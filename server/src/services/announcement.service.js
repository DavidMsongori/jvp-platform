import mongoose from "mongoose";

import Announcement from "../models/announcement.model.js";
import AnnouncementRead from "../models/announcementRead.model.js";
import Leader from "../models/leader.model.js";

/* ==========================================================
   ERROR HELPER
========================================================== */

const serviceError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/* ==========================================================
   CONSTANTS
========================================================== */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/* ==========================================================
   NORMALIZATION HELPERS
========================================================== */

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const getPagination = (page = DEFAULT_PAGE, limit = DEFAULT_LIMIT) => {
  const safePage = Math.max(1, Number(page) || DEFAULT_PAGE);
  const safeLimit = Math.min(
    MAX_LIMIT,
    Math.max(1, Number(limit) || DEFAULT_LIMIT)
  );

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
};

/* ==========================================================
   ACTIVE LEADERSHIP RECORDS
========================================================== */

/**
 * Gets every active leadership record belonging to
 * the authenticated member.
 *
 * A member may hold more than one active appointment.
 */

const getActiveLeadershipRecords = async (memberId) => {
  if (!memberId) {
    throw serviceError(
      403,
      "An active leadership workspace account is required."
    );
  }

  const leaders = await Leader.find({
    member: memberId,
    isActive: true,
    status: "active",
  }).lean();

  if (!leaders.length) {
    throw serviceError(
      403,
      "You do not have an active leadership appointment."
    );
  }

  return leaders;
};

/* ==========================================================
   AUDIENCE MATCHING
========================================================== */

/**
 * Returns true when at least one active leadership
 * record matches the announcement audience.
 *
 * Multiple targeting conditions use OR matching.
 */

const leaderMatchesAudience = (leader, audience = {}) => {
  if (audience.allLeaders === true) {
    return true;
  }

  const level = normalize(leader.level);
  const county = normalize(leader.county);
  const constituency = normalize(leader.constituency);
  const ward = normalize(leader.ward);

  const matchesLevel =
    (audience.leadershipLevels || []).some(
      (target) => normalize(target) === level
    );

  const matchesCounty =
    (audience.counties || []).some(
      (target) => normalize(target) === county
    );

  const matchesConstituency =
    (audience.constituencies || []).some(
      (target) =>
        normalize(target.county) === county &&
        normalize(target.constituency) === constituency
    );

  const matchesWard =
    (audience.wards || []).some(
      (target) =>
        normalize(target.county) === county &&
        normalize(target.constituency) === constituency &&
        normalize(target.ward) === ward
    );

  return (
    matchesLevel ||
    matchesCounty ||
    matchesConstituency ||
    matchesWard
  );
};

/**
 * Finds the active leadership record that grants
 * the member access to this announcement.
 */

const getMatchingLeader = (leaders, announcement) => {
  return leaders.find((leader) =>
    leaderMatchesAudience(
      leader,
      announcement.audience
    )
  );
};

/* ==========================================================
   ANNOUNCEMENT ACCESS
========================================================== */

const getAccessibleAnnouncement = async ({
  announcementId,
  leaders,
}) => {
  if (!isValidObjectId(announcementId)) {
    throw serviceError(400, "Invalid announcement ID.");
  }

  const announcement = await Announcement.findOne({
    _id: announcementId,
    status: "published",
    deletedAt: null,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } },
    ],
  });

  if (!announcement) {
    throw serviceError(
      404,
      "Announcement not found or is no longer available."
    );
  }

  const matchingLeader = getMatchingLeader(
    leaders,
    announcement
  );

  if (!matchingLeader) {
    throw serviceError(
      403,
      "You do not have permission to access this announcement."
    );
  }

  return {
    announcement,
    matchingLeader,
  };
};

/* ==========================================================
   CREATE ANNOUNCEMENT
========================================================== */

/**
 * Creates a new announcement.
 *
 * New announcements are always created as drafts.
 * Publishing is handled separately.
 */

export const createAnnouncement = async ({
  data,
  userId,
}) => {
  if (!userId) {
    throw serviceError(401, "Authentication required.");
  }

  if (!data || typeof data !== "object") {
    throw serviceError(400, "Announcement data is required.");
  }

  const announcement = await Announcement.create({
    title: data.title,
    summary: data.summary || "",
    content: data.content,
    category: data.category || "general",
    priority: data.priority || "normal",

    audience: data.audience || {
      allLeaders: true,
    },

    meeting: data.meeting || null,
    attachments: data.attachments || [],
    isPinned: data.isPinned === true,

    status: "draft",
    publishedAt: null,
    publishedBy: null,
    archivedAt: null,
    archivedBy: null,
    deletedAt: null,

    createdBy: userId,
    updatedBy: userId,
  });

  return announcement;
};

/* ==========================================================
   UPDATE ANNOUNCEMENT
========================================================== */

/**
 * Updates announcement content and settings.
 *
 * Publication status and audit fields cannot be
 * changed through this operation.
 */

export const updateAnnouncement = async ({
  announcementId,
  data,
  userId,
}) => {
  if (!isValidObjectId(announcementId)) {
    throw serviceError(400, "Invalid announcement ID.");
  }

  if (!data || typeof data !== "object") {
    throw serviceError(400, "Update data is required.");
  }

  const announcement = await Announcement.findOne({
    _id: announcementId,
    deletedAt: null,
  });

  if (!announcement) {
    throw serviceError(404, "Announcement not found.");
  }

  if (announcement.status === "archived") {
    throw serviceError(
      400,
      "Archived announcements cannot be edited."
    );
  }

  const allowedFields = [
    "title",
    "summary",
    "content",
    "category",
    "priority",
    "audience",
    "meeting",
    "attachments",
    "isPinned",
    "expiresAt",
  ];

  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      announcement[field] = data[field];
    }
  });

  announcement.updatedBy = userId;

  await announcement.save();

  return announcement;
};

/* ==========================================================
   PUBLISH ANNOUNCEMENT
========================================================== */

export const publishAnnouncement = async ({
  announcementId,
  userId,
}) => {
  if (!isValidObjectId(announcementId)) {
    throw serviceError(400, "Invalid announcement ID.");
  }

  const announcement = await Announcement.findOne({
    _id: announcementId,
    deletedAt: null,
  });

  if (!announcement) {
    throw serviceError(404, "Announcement not found.");
  }

  if (announcement.status === "archived") {
    throw serviceError(
      400,
      "An archived announcement cannot be published."
    );
  }

  if (
    announcement.expiresAt &&
    announcement.expiresAt <= new Date()
  ) {
    throw serviceError(
      400,
      "An expired announcement cannot be published."
    );
  }

  announcement.status = "published";
  announcement.publishedAt =
    announcement.publishedAt || new Date();
  announcement.publishedBy = userId;
  announcement.updatedBy = userId;

  await announcement.save();

  return announcement;
};

/* ==========================================================
   ARCHIVE ANNOUNCEMENT
========================================================== */

export const archiveAnnouncement = async ({
  announcementId,
  userId,
}) => {
  if (!isValidObjectId(announcementId)) {
    throw serviceError(400, "Invalid announcement ID.");
  }

  const announcement = await Announcement.findOne({
    _id: announcementId,
    deletedAt: null,
  });

  if (!announcement) {
    throw serviceError(404, "Announcement not found.");
  }

  announcement.status = "archived";
  announcement.archivedAt = new Date();
  announcement.archivedBy = userId;
  announcement.updatedBy = userId;

  await announcement.save();

  return announcement;
};

/* ==========================================================
   SOFT DELETE ANNOUNCEMENT
========================================================== */

export const deleteAnnouncement = async ({
  announcementId,
  userId,
}) => {
  if (!isValidObjectId(announcementId)) {
    throw serviceError(400, "Invalid announcement ID.");
  }

  const announcement = await Announcement.findOne({
    _id: announcementId,
    deletedAt: null,
  });

  if (!announcement) {
    throw serviceError(404, "Announcement not found.");
  }

  announcement.deletedAt = new Date();
  announcement.status = "archived";
  announcement.archivedAt =
    announcement.archivedAt || new Date();
  announcement.archivedBy = userId;
  announcement.updatedBy = userId;

  await announcement.save();

  return announcement;
};

/* ==========================================================
   ADMIN ANNOUNCEMENT LIST
========================================================== */

/**
 * Returns announcements for the management interface.
 *
 * Administrators can filter by status and category.
 */

export const getAdminAnnouncements = async ({
  page,
  limit,
  status,
  category,
  search,
  includeDeleted = false,
} = {}) => {
  const pagination = getPagination(page, limit);

  const query = {};

  if (!includeDeleted) {
    query.deletedAt = null;
  }

  if (status) {
    query.status = status;
  }

  if (category) {
    query.category = category;
  }

  if (search && String(search).trim()) {
    const searchTerm = String(search).trim();

    query.$or = [
      { title: { $regex: searchTerm, $options: "i" } },
      { summary: { $regex: searchTerm, $options: "i" } },
      { content: { $regex: searchTerm, $options: "i" } },
    ];
  }

  const [announcements, total] = await Promise.all([
    Announcement.find(query)
      .populate("createdBy", "email")
      .populate("updatedBy", "email")
      .populate("publishedBy", "email")
      .populate("archivedBy", "email")
      .sort({
        createdAt: -1,
      })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),

    Announcement.countDocuments(query),
  ]);

  return {
    announcements,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
};

/* ==========================================================
   LEADERSHIP ANNOUNCEMENT FEED
========================================================== */

/**
 * Returns published announcements visible to the
 * authenticated member's active leadership records.
 *
 * Read status is calculated for the current page.
 * Overall unread count is calculated across the
 * entire visible announcement feed.
 */

export const getLeadershipAnnouncements = async ({
  memberId,
  userId,
  page,
  limit,
  category,
} = {}) => {
  if (!userId) {
    throw serviceError(401, "Authentication required.");
  }

  const leaders = await getActiveLeadershipRecords(memberId);
  const pagination = getPagination(page, limit);

  const query = {
    status: "published",
    deletedAt: null,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } },
    ],
  };

  if (category) {
    query.category = category;
  }

  /*
   * Fetch the published records, then apply audience
   * matching against all active leadership appointments.
   */

  const candidates = await Announcement.find(query)
    .sort({
      isPinned: -1,
      publishedAt: -1,
      createdAt: -1,
    })
    .lean();

  const visibleAnnouncements = candidates.filter(
    (announcement) =>
      Boolean(getMatchingLeader(leaders, announcement))
  );

  const total = visibleAnnouncements.length;

  const paginatedAnnouncements =
    visibleAnnouncements.slice(
      pagination.skip,
      pagination.skip + pagination.limit
    );

  /*
   * Current-page IDs are used to display individual
   * read indicators in the frontend.
   */

  const announcementIds = paginatedAnnouncements.map(
    (announcement) => announcement._id
  );

  /*
   * All visible IDs are used to calculate the overall
   * unread count across every page.
   */

  const visibleAnnouncementIds = visibleAnnouncements.map(
    (announcement) => announcement._id
  );

  const [readRecords, totalReadCount] = await Promise.all([
    announcementIds.length
      ? AnnouncementRead.find({
          announcement: { $in: announcementIds },
          user: userId,
        }).lean()
      : [],

    visibleAnnouncementIds.length
      ? AnnouncementRead.countDocuments({
          announcement: { $in: visibleAnnouncementIds },
          user: userId,
        })
      : 0,
  ]);

  /*
   * Build read-status lookup for the current page.
   */

  const readMap = new Map(
    readRecords.map((record) => [
      String(record.announcement),
      record,
    ])
  );

  /*
   * Attach read status to each announcement on
   * the current page.
   */

  const announcements = paginatedAnnouncements.map(
    (announcement) => {
      const readRecord = readMap.get(
        String(announcement._id)
      );

      return {
        ...announcement,
        isRead: Boolean(readRecord),
        readAt: readRecord?.readAt || null,
      };
    }
  );

  return {
    announcements,

    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },

    unreadCount: Math.max(0, total - totalReadCount),
  };
};

/* ==========================================================
   GET ONE ANNOUNCEMENT FOR A LEADER
========================================================== */

export const getLeadershipAnnouncementById = async ({
  announcementId,
  memberId,
}) => {
  const leaders = await getActiveLeadershipRecords(memberId);

  const { announcement } = await getAccessibleAnnouncement({
    announcementId,
    leaders,
  });

  const result = announcement.toObject();

  return result;
};

/* ==========================================================
   MARK ANNOUNCEMENT AS READ
========================================================== */

/**
 * Creates one read receipt per announcement and user.
 *
 * Repeat views update lastViewedAt and viewCount.
 * The first matching leadership record is retained.
 */

export const markAnnouncementAsRead = async ({
  announcementId,
  memberId,
  userId,
}) => {
  if (!userId) {
    throw serviceError(401, "Authentication required.");
  }

  const leaders = await getActiveLeadershipRecords(memberId);

  const { matchingLeader } = await getAccessibleAnnouncement({
    announcementId,
    leaders,
  });

  const now = new Date();

  let readRecord = await AnnouncementRead.findOne({
    announcement: announcementId,
    user: userId,
  });

  if (readRecord) {
    readRecord.lastViewedAt = now;
    readRecord.viewCount += 1;

    await readRecord.save();

    return readRecord;
  }

  try {
    readRecord = await AnnouncementRead.create({
      announcement: announcementId,
      user: userId,
      leader: matchingLeader._id,
      readAt: now,
      lastViewedAt: now,
      viewCount: 1,
    });

    return readRecord;
  } catch (error) {
    // Handle simultaneous first-time reads.
    if (error.code !== 11000) {
      throw error;
    }

    readRecord = await AnnouncementRead.findOne({
      announcement: announcementId,
      user: userId,
    });

    if (!readRecord) {
      throw error;
    }

    readRecord.lastViewedAt = now;
    readRecord.viewCount += 1;

    await readRecord.save();

    return readRecord;
  }
};

/* ==========================================================
   ANNOUNCEMENT READ STATISTICS
========================================================== */

/**
 * Returns readership statistics for an announcement.
 */

export const getAnnouncementReadStats = async ({
  announcementId,
}) => {
  if (!isValidObjectId(announcementId)) {
    throw serviceError(400, "Invalid announcement ID.");
  }

  const announcement = await Announcement.findOne({
    _id: announcementId,
    deletedAt: null,
  }).select("_id title status");

  if (!announcement) {
    throw serviceError(404, "Announcement not found.");
  }

  const [totalReaders, recentReaders] = await Promise.all([
    AnnouncementRead.countDocuments({
      announcement: announcementId,
    }),

    AnnouncementRead.find({
      announcement: announcementId,
    })
      .populate("user", "name email")
      .populate("leader", "position level county constituency ward")
      .sort({ readAt: -1 })
      .limit(100)
      .lean(),
  ]);

  return {
    announcement,
    totalReaders,
    recentReaders,
  };
};