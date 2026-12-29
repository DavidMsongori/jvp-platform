
import {
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
  deleteAnnouncement,
  getAdminAnnouncements,
  getLeadershipAnnouncements,
  getLeadershipAnnouncementById,
  markAnnouncementAsRead,
  getAnnouncementReadStats,
} from "../services/announcement.service.js";

/* ==========================================================
   RESPONSE HELPERS
========================================================== */

const successResponse = (
  res,
  message,
  data,
  statusCode = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/* ==========================================================
   AUTHENTICATED USER HELPERS
========================================================== */

const getUserId = (req) => {
  return req.user?._id || req.user?.id;
};

const getMemberId = (req) => {
  return req.member?._id || null;
};

const getAnnouncementId = (req) => {
  return req.params.announcementId || req.params.id;
};

/* ==========================================================
   CREATE ANNOUNCEMENT
========================================================== */

/**
 * POST /api/announcements
 *
 * Creates a new announcement draft.
 */

export const createAnnouncementController = async (
  req,
  res,
  next
) => {
  try {
    const announcement = await createAnnouncement({
      data: req.body,
      userId: getUserId(req),
    });

    return successResponse(
      res,
      "Announcement draft created successfully.",
      announcement,
      201
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   UPDATE ANNOUNCEMENT
========================================================== */

/**
 * PUT /api/announcements/:announcementId
 */

export const updateAnnouncementController = async (
  req,
  res,
  next
) => {
  try {
    const announcement = await updateAnnouncement({
      announcementId: getAnnouncementId(req),
      data: req.body,
      userId: getUserId(req),
    });

    return successResponse(
      res,
      "Announcement updated successfully.",
      announcement
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   PUBLISH ANNOUNCEMENT
========================================================== */

/**
 * PATCH /api/announcements/:announcementId/publish
 */

export const publishAnnouncementController = async (
  req,
  res,
  next
) => {
  try {
    const announcement = await publishAnnouncement({
      announcementId: getAnnouncementId(req),
      userId: getUserId(req),
    });

    return successResponse(
      res,
      "Announcement published successfully.",
      announcement
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   ARCHIVE ANNOUNCEMENT
========================================================== */

/**
 * PATCH /api/announcements/:announcementId/archive
 */

export const archiveAnnouncementController = async (
  req,
  res,
  next
) => {
  try {
    const announcement = await archiveAnnouncement({
      announcementId: getAnnouncementId(req),
      userId: getUserId(req),
    });

    return successResponse(
      res,
      "Announcement archived successfully.",
      announcement
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   DELETE ANNOUNCEMENT
========================================================== */

/**
 * DELETE /api/announcements/:announcementId
 *
 * Performs a soft deletion.
 */

export const deleteAnnouncementController = async (
  req,
  res,
  next
) => {
  try {
    const announcement = await deleteAnnouncement({
      announcementId: getAnnouncementId(req),
      userId: getUserId(req),
    });

    return successResponse(
      res,
      "Announcement deleted successfully.",
      announcement
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   ADMIN ANNOUNCEMENT LIST
========================================================== */

/**
 * GET /api/announcements/admin
 *
 * Returns announcements for the management interface.
 */

export const getAdminAnnouncementsController = async (
  req,
  res,
  next
) => {
  try {
    const result = await getAdminAnnouncements({
      page: req.query.page,
      limit: req.query.limit,
      status: req.query.status,
      category: req.query.category,
      search: req.query.search,
      includeDeleted: req.query.includeDeleted === "true",
    });

    return successResponse(
      res,
      "Announcements retrieved successfully.",
      result
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   LEADERSHIP ANNOUNCEMENT FEED
========================================================== */

/**
 * GET /api/announcements/leadership
 *
 * Returns announcements visible to the active leader.
 */

export const getLeadershipAnnouncementsController = async (
  req,
  res,
  next
) => {
  try {
    const result = await getLeadershipAnnouncements({
      memberId: getMemberId(req),
      userId: getUserId(req),
      page: req.query.page,
      limit: req.query.limit,
      category: req.query.category,
    });

    return successResponse(
      res,
      "Leadership announcements retrieved successfully.",
      result
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   GET ONE LEADERSHIP ANNOUNCEMENT
========================================================== */

/**
 * GET /api/announcements/leadership/:announcementId
 */

export const getLeadershipAnnouncementByIdController = async (
  req,
  res,
  next
) => {
  try {
    const announcement = await getLeadershipAnnouncementById({
      announcementId: getAnnouncementId(req),
      memberId: getMemberId(req),
    });

    return successResponse(
      res,
      "Announcement retrieved successfully.",
      announcement
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   MARK ANNOUNCEMENT AS READ
========================================================== */

/**
 * POST /api/announcements/leadership/:announcementId/read
 */

export const markAnnouncementAsReadController = async (
  req,
  res,
  next
) => {
  try {
    const readRecord = await markAnnouncementAsRead({
      announcementId: getAnnouncementId(req),
      memberId: getMemberId(req),
      userId: getUserId(req),
    });

    return successResponse(
      res,
      "Announcement marked as read.",
      readRecord
    );
  } catch (error) {
    next(error);
  }
};

/* ==========================================================
   ANNOUNCEMENT READ STATISTICS
========================================================== */

/**
 * GET /api/announcements/:announcementId/read-stats
 */

export const getAnnouncementReadStatsController = async (
  req,
  res,
  next
) => {
  try {
    const result = await getAnnouncementReadStats({
      announcementId: getAnnouncementId(req),
    });

    return successResponse(
      res,
      "Announcement readership retrieved successfully.",
      result
    );
  } catch (error) {
    next(error);
  }
};
