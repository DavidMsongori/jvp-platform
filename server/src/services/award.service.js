
import mongoose from "mongoose";

import Award from "../models/Award.js";
import AwardVote from "../models/AwardVote.js";
import Member from "../models/Member.js";

import {
  uploadImage,
  deleteImage,
} from "../config/cloudinary.js";

/* =========================================================
   HELPERS
========================================================= */

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const COASTAL_COUNTIES = [
  "Mombasa",
  "Kwale",
  "Kilifi",
  "Tana River",
  "Lamu",
  "Taita Taveta",
];

const getAwardById = async (awardId) => {
  if (!isValidId(awardId)) {
    throw createHttpError("Invalid award ID.", 400);
  }

  const award = await Award.findById(awardId);

  if (!award) {
    throw createHttpError("Award event not found.", 404);
  }

  return award;
};

const getCategory = (award, categoryId) => {
  if (!isValidId(categoryId)) {
    throw createHttpError("Invalid category ID.", 400);
  }

  const category = award.categories.id(categoryId);

  if (!category) {
    throw createHttpError("Award category not found.", 404);
  }

  return category;
};

const getContestant = (category, contestantId) => {
  if (!isValidId(contestantId)) {
    throw createHttpError("Invalid contestant ID.", 400);
  }

  const contestant = category.contestants.id(contestantId);

  if (!contestant) {
    throw createHttpError("Contestant not found.", 404);
  }

  return contestant;
};

const ensureAwardIsNotClosed = (award) => {
  if (award.status === "closed") {
    throw createHttpError(
      "A closed awards event cannot be modified.",
      409
    );
  }
};

const ensureAdministrator = (userId) => {
  if (!userId) {
    throw createHttpError(
      "Authenticated administrator is required.",
      401
    );
  }
};

const normalizeName = (value = "") =>
  String(value).trim().toLowerCase();

const validateVotingWindow = (award) => {
  if (award.status !== "published") {
    throw createHttpError(
      "Voting is not available for this awards event.",
      403
    );
  }

  if (!award.voting?.enabled) {
    throw createHttpError(
      "Voting is currently closed.",
      403
    );
  }

  const now = new Date();
  const opensAt = award.voting.opensAt;
  const closesAt = award.voting.closesAt;

  if (!opensAt || !closesAt) {
    throw createHttpError(
      "The voting schedule has not been configured.",
      403
    );
  }

  if (now < new Date(opensAt)) {
    throw createHttpError(
      "Voting has not opened yet.",
      403
    );
  }

  if (now >= new Date(closesAt)) {
    throw createHttpError(
      "Voting has closed.",
      403
    );
  }
};

const validateCounty = (county) => {
  if (county && !COASTAL_COUNTIES.includes(county)) {
    throw createHttpError("Invalid coastal county.", 400);
  }
};

const validateDisplayOrder = (value) => {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 0) {
    throw createHttpError(
      "Display order must be a non-negative integer.",
      400
    );
  }

  const safelyDeleteContestantPhoto = async (publicId) => {
  if (!publicId) return;

  try {
    await deleteImage(publicId);
  } catch (error) {
    // Image cleanup must not undo a successful database update.
    console.error(
      "Failed to delete contestant photo from Cloudinary:",
      error.message
    );
  }
};

  return number;
};

/* =========================================================
   ADMIN — CREATE AWARD EVENT
========================================================= */


export const createAward = async ({
  year,
  title,
  description = "",
  createdBy,
}) => {
  ensureAdministrator(createdBy);

  const awardYear = Number(year);

  if (
    !Number.isInteger(awardYear) ||
    awardYear < 2020 ||
    awardYear > 2100
  ) {
    throw createHttpError(
      "Please provide a valid award year.",
      400
    );
  }

  try {
    return await Award.create({
      year: awardYear,
      title:
        typeof title === "string" && title.trim()
          ? title.trim()
          : `JVP Awards and Recognition ${awardYear}`,
      description:
        typeof description === "string"
          ? description.trim()
          : "",
      status: "draft",
      createdBy,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createHttpError(
        "An awards event with these unique details already exists.",
        409
      );
    }

    throw error;
  }
};


/* =========================================================
   PUBLIC — GET PUBLISHED AWARDS
========================================================= */

export const getPublicAwards = async () => {
  const awards = await Award.find({
    status: "published",
  })
    .select(
      "year title description status voting.opensAt voting.closesAt voting.enabled voting.resultsPublished categories"
    )
    .sort({ year: -1 })
    .lean();

  return awards.map((award) => ({
    ...award,

    categories: (award.categories || [])
      .filter(
        (category) => category.status === "active"
      )
      .map((category) => ({
        ...category,

        contestants: (category.contestants || []).filter(
          (contestant) => contestant.status === "active"
        ),
      })),
  }));
};

/* =========================================================
   PUBLIC — GET AWARD DETAILS
========================================================= */

export const getPublicAwardById = async (awardId) => {
  const award = await getAwardById(awardId);

  if (award.status !== "published") {
    throw createHttpError(
      "This awards event is not available.",
      404
    );
  }

  const result = award.toObject();

  result.categories = (result.categories || [])
    .filter(
      (category) => category.status === "active"
    )
    .map((category) => ({
      ...category,

      contestants: (category.contestants || []).filter(
        (contestant) => contestant.status === "active"
      ),
    }));

  return result;
};

/* =========================================================
   ADMIN — GET ALL AWARDS
========================================================= */

export const getAdminAwards = async () => {
  return Award.find()
    .sort({ year: -1 })
    .lean();
};

/* =========================================================
   ADMIN — GET ONE AWARD
========================================================= */

export const getAdminAwardById = async (awardId) => {
  return getAwardById(awardId);
};

/* =========================================================
   ADMIN — UPDATE AWARD DETAILS
========================================================= */

export const updateAward = async ({
  awardId,
  title,
  description,
  updatedBy,
}) => {
  ensureAdministrator(updatedBy);

  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  if (title !== undefined) {
    if (
      typeof title !== "string" ||
      !title.trim()
    ) {
      throw createHttpError(
        "Award title is required.",
        400
      );
    }

    award.title = title.trim();
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      throw createHttpError(
        "Invalid award description.",
        400
      );
    }

    award.description = description.trim();
  }

  award.updatedBy = updatedBy;

  await award.save();

  return award;
};

/* =========================================================
   ADMIN — PUBLISH / CLOSE AWARD
========================================================= */


export const updateAwardStatus = async ({
  awardId,
  status,
  updatedBy,
}) => {
  ensureAdministrator(updatedBy);

  const allowedStatuses = [
    "draft",
    "published",
    "closed",
  ];

  if (!allowedStatuses.includes(status)) {
    throw createHttpError(
      "Invalid awards status.",
      400
    );
  }

  const award = await getAwardById(awardId);

  if (
    award.status === "closed" &&
    status !== "closed"
  ) {
    throw createHttpError(
      "A closed awards event cannot be reopened.",
      409
    );
  }

  award.status = status;

  // Closing an event also disables voting.
  if (status === "closed") {
    award.voting.enabled = false;
  }

  award.updatedBy = updatedBy;

  await award.save();

  return award;
};


/* =========================================================
   ADMIN — ADD CATEGORY
========================================================= */


export const createAwardCategory = async ({
  awardId,
  name,
  description = "",
  icon = "🏆",
  displayOrder = 0,
  createdBy,
}) => {
  ensureAdministrator(createdBy);

  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  const cleanName =
    typeof name === "string" ? name.trim() : "";

  if (!cleanName) {
    throw createHttpError(
      "Category name is required.",
      400
    );
  }

  const duplicate = award.categories.some(
    (category) =>
      normalizeName(category.name) ===
      normalizeName(cleanName)
  );

  if (duplicate) {
    throw createHttpError(
      "A category with this name already exists.",
      409
    );
  }

  award.categories.push({
    name: cleanName,
    description:
      typeof description === "string"
        ? description.trim()
        : "",
    icon:
      typeof icon === "string" && icon.trim()
        ? icon.trim()
        : "🏆",
    displayOrder: validateDisplayOrder(displayOrder),
    status: "draft",
    contestants: [],
  });

  award.updatedBy = createdBy;

  await award.save();

  return award.categories[
    award.categories.length - 1
  ];
};


/* =========================================================
   ADMIN — UPDATE CATEGORY
========================================================= */

export const updateAwardCategory = async ({
  awardId,
  categoryId,
  name,
  description,
  icon,
  displayOrder,
  status,
  updatedBy,
}) => {
  ensureAdministrator(updatedBy);

  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  const category = getCategory(award, categoryId);

  if (name !== undefined) {
    const cleanName =
      typeof name === "string" ? name.trim() : "";

    if (!cleanName) {
      throw createHttpError(
        "Category name is required.",
        400
      );
    }

    const duplicate = award.categories.some(
      (item) =>
        item._id.toString() !== categoryId.toString() &&
        normalizeName(item.name) === normalizeName(cleanName)
    );

    if (duplicate) {
      throw createHttpError(
        "Another category already uses this name.",
        409
      );
    }

    category.name = cleanName;
  }

  if (description !== undefined) {
    category.description =
      typeof description === "string"
        ? description.trim()
        : "";
  }

  if (icon !== undefined) {
    category.icon =
      typeof icon === "string" ? icon.trim() : "🏆";
  }

  if (displayOrder !== undefined) {
    category.displayOrder =
      validateDisplayOrder(displayOrder);
  }

  if (status !== undefined) {
    if (!["draft", "active", "inactive"].includes(status)) {
      throw createHttpError(
        "Invalid category status.",
        400
      );
    }

    category.status = status;
  }

  award.updatedBy = updatedBy;

  await award.save();

  return category;
};

/* =========================================================
   ADMIN — DELETE CATEGORY
========================================================= */

export const deleteAwardCategory = async ({
  awardId,
  categoryId,
}) => {
  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  const category = getCategory(award, categoryId);

  const existingVotes = await AwardVote.exists({
    award: award._id,
    category: category._id,
  });

  if (existingVotes) {
    throw createHttpError(
      "This category already has votes and cannot be deleted. Deactivate it instead.",
      409
    );
  }

 const photoPublicIds = category.contestants
  .map((contestant) => contestant.profilePhotoPublicId)
  .filter(Boolean);

award.categories.pull(category._id);

await award.save();

await Promise.all(
  photoPublicIds.map(safelyDeleteContestantPhoto)
);

  return {
    success: true,
    message: "Award category deleted successfully.",
  };
};

/* =========================================================
   ADMIN — ADD CONTESTANT
========================================================= */


export const addAwardContestant = async ({
  awardId,
  categoryId,
  memberId,
  fullName,
  position = "",
  county,
  profilePhoto = "",
  photoFile,
  description = "",
  displayOrder = 0,
  createdBy,
}) => {
  ensureAdministrator(createdBy);

  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  const category = getCategory(award, categoryId);

  let member = null;

  if (memberId) {
    if (!isValidId(memberId)) {
      throw createHttpError("Invalid member ID.", 400);
    }

    member = await Member.findById(memberId);

    if (!member) {
      throw createHttpError("JVP member not found.", 404);
    }

    const alreadyLinked = category.contestants.some(
      (item) =>
        item.member &&
        item.member.toString() === member._id.toString()
    );

    if (alreadyLinked) {
      throw createHttpError(
        "This member is already listed in this category.",
        409
      );
    }
  }

  const memberFullName = member
    ? [
        member.firstName,
        member.middleName,
        member.lastName,
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  const cleanName = (
    typeof fullName === "string" && fullName.trim()
      ? fullName.trim()
      : memberFullName
  ).trim();

  if (!cleanName) {
    throw createHttpError(
      "Contestant full name is required.",
      400
    );
  }

  const duplicateName = category.contestants.some(
    (item) =>
      normalizeName(item.fullName) ===
      normalizeName(cleanName)
  );

  if (duplicateName) {
    throw createHttpError(
      "A contestant with this name already exists in this category.",
      409
    );
  }

  const contestantCounty =
    county || member?.county || undefined;

  validateCounty(contestantCounty);

  const cleanDisplayOrder =
    validateDisplayOrder(displayOrder);

  let uploadedPhoto = null;

  // Upload the selected photo directly to Cloudinary.
  if (photoFile?.buffer) {
    uploadedPhoto = await uploadImage(photoFile.buffer, {
      folder: "jvp-connect/awards/contestants",
    });
  }

  category.contestants.push({
    member: member?._id || null,
    fullName: cleanName,
    position:
      typeof position === "string" ? position.trim() : "",
    county: contestantCounty,

    profilePhoto:
      uploadedPhoto?.secureUrl ||
      profilePhoto ||
      member?.profilePhoto ||
      "",

    profilePhotoPublicId:
      uploadedPhoto?.publicId || "",

    description:
      typeof description === "string"
        ? description.trim()
        : "",

    displayOrder: cleanDisplayOrder,
    status: "active",
  });

  award.updatedBy = createdBy;

  try {
    await award.save();
  } catch (error) {
    // Remove the newly uploaded image if saving fails.
    if (uploadedPhoto?.publicId) {
      await safelyDeleteContestantPhoto(
        uploadedPhoto.publicId
      );
    }

    throw error;
  }

  return category.contestants[
    category.contestants.length - 1
  ];
};


/* =========================================================
   ADMIN — UPDATE CONTESTANT
========================================================= */

export const updateAwardContestant = async ({
  awardId,
  categoryId,
  contestantId,
  fullName,
  position,
  county,
  profilePhoto,
  photoFile,
  description,
  displayOrder,
  status,
  updatedBy,
}) => {
  ensureAdministrator(updatedBy);

  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  const category = getCategory(award, categoryId);
  const contestant = getContestant(category, contestantId);

  if (fullName !== undefined) {
    if (
      typeof fullName !== "string" ||
      !fullName.trim()
    ) {
      throw createHttpError(
        "Contestant name is required.",
        400
      );
    }

    const duplicate = category.contestants.some(
      (item) =>
        item._id.toString() !== contestantId.toString() &&
        normalizeName(item.fullName) ===
          normalizeName(fullName)
    );

    if (duplicate) {
      throw createHttpError(
        "Another contestant already uses this name in this category.",
        409
      );
    }

    contestant.fullName = fullName.trim();
  }

  if (position !== undefined) {
    contestant.position =
      typeof position === "string" ? position.trim() : "";
  }

  if (county !== undefined) {
    validateCounty(county);
    contestant.county = county || undefined;
  }

  if (description !== undefined) {
    contestant.description =
      typeof description === "string"
        ? description.trim()
        : "";
  }

  if (displayOrder !== undefined) {
    contestant.displayOrder =
      validateDisplayOrder(displayOrder);
  }

  if (status !== undefined) {
    if (!["active", "inactive"].includes(status)) {
      throw createHttpError(
        "Contestant status must be active or inactive.",
        400
      );
    }

    contestant.status = status;
  }

  const previousPhotoPublicId =
    contestant.profilePhotoPublicId || "";

  let uploadedPhoto = null;

  // A newly selected file takes priority over the existing photo.
  if (photoFile?.buffer) {
    uploadedPhoto = await uploadImage(photoFile.buffer, {
      folder: "jvp-connect/awards/contestants",
    });

    contestant.profilePhoto = uploadedPhoto.secureUrl;
    contestant.profilePhotoPublicId = uploadedPhoto.publicId;
  } else if (profilePhoto !== undefined) {
  const previousPhotoUrl = contestant.profilePhoto;

  contestant.profilePhoto = profilePhoto;

  if (profilePhoto !== previousPhotoUrl) {
    contestant.profilePhotoPublicId = "";
  }
}

  award.updatedBy = updatedBy;

  try {
    await award.save();
  } catch (error) {
    // Preserve the old image if the database update fails.
    if (uploadedPhoto?.publicId) {
      await safelyDeleteContestantPhoto(
        uploadedPhoto.publicId
      );
    }

    throw error;
  }

  // Only delete the previous image after the new data is saved.
  if (
    uploadedPhoto?.publicId &&
    previousPhotoPublicId &&
    previousPhotoPublicId !== uploadedPhoto.publicId
  ) {
    await safelyDeleteContestantPhoto(
      previousPhotoPublicId
    );
  }

  return contestant;
};

/* =========================================================
   ADMIN — REMOVE CONTESTANT
========================================================= */

export const removeAwardContestant = async ({
  awardId,
  categoryId,
  contestantId,
}) => {
  const award = await getAwardById(awardId);

  ensureAwardIsNotClosed(award);

  const category = getCategory(award, categoryId);
  const contestant = getContestant(category, contestantId);

  const existingVotes = await AwardVote.exists({
    award: award._id,
    category: category._id,
    contestant: contestant._id,
  });

  if (existingVotes) {
    throw createHttpError(
      "This contestant already has votes and cannot be removed. Deactivate the contestant instead.",
      409
    );
  }

  const photoPublicId =
    contestant.profilePhotoPublicId || "";

  category.contestants.pull(contestant._id);

  await award.save();

  // Delete the Cloudinary image only after successful removal.
  await safelyDeleteContestantPhoto(photoPublicId);

  return {
    success: true,
    message: "Contestant removed successfully.",
  };
};

/* =========================================================
   ADMIN — VOTING SETTINGS
========================================================= */


export const updateAwardVotingSettings = async ({
  awardId,
  enabled,
  opensAt,
  closesAt,
  updatedBy,
}) => {
  ensureAdministrator(updatedBy);

  const award = await getAwardById(awardId);

  if (award.status === "closed") {
    throw createHttpError(
      "Voting settings cannot be changed after the awards event is closed.",
      409
    );
  }

  if (typeof enabled !== "boolean") {
    throw createHttpError(
      "Voting enabled must be true or false.",
      400
    );
  }

  if (enabled && award.status !== "published") {
    throw createHttpError(
      "Publish the awards event before opening voting.",
      409
    );
  }

  let openingDate = null;
  let closingDate = null;

  if (enabled) {
    // Require at least one active category with
    // at least one active contestant.
    const hasEligibleContestants =
      award.categories.some(
        (category) =>
          category.status === "active" &&
          category.contestants.some(
            (contestant) =>
              contestant.status === "active"
          )
      );

    if (!hasEligibleContestants) {
      throw createHttpError(
        "Add at least one active contestant to an active category before enabling voting.",
        409
      );
    }

    openingDate = new Date(opensAt);
    closingDate = new Date(closesAt);

    if (
      !opensAt ||
      !closesAt ||
      Number.isNaN(openingDate.getTime()) ||
      Number.isNaN(closingDate.getTime())
    ) {
      throw createHttpError(
        "Valid voting opening and closing dates are required.",
        400
      );
    }

    if (closingDate <= openingDate) {
      throw createHttpError(
        "Voting must close after it opens.",
        400
      );
    }

    if (closingDate <= new Date()) {
      throw createHttpError(
        "The voting closing date must be in the future.",
        400
      );
    }
  }

  award.voting.enabled = enabled;
  award.voting.opensAt = enabled ? openingDate : null;
  award.voting.closesAt = enabled ? closingDate : null;
  award.updatedBy = updatedBy;

  await award.save();

  return award;
};


/* =========================================================
   MEMBER — CAST VOTE
========================================================= */

export const castAwardVote = async ({
  awardId,
  categoryId,
  contestantId,
  voterId,
}) => {
  if (
    !isValidId(awardId) ||
    !isValidId(categoryId) ||
    !isValidId(contestantId) ||
    !isValidId(voterId)
  ) {
    throw createHttpError(
      "Invalid voting information.",
      400
    );
  }

  // The voter ID must originate from the verified
  // awardVotingAuth middleware, never from the request body.

  const member = await Member.findOne({
    _id: voterId,
    accountActivated: true,
  }).select("_id");

  if (!member) {
    throw createHttpError(
      "Only members with activated accounts can vote.",
      403
    );
  }

  const award = await getAwardById(awardId);

  validateVotingWindow(award);

  const category = getCategory(award, categoryId);

  if (category.status !== "active") {
    throw createHttpError(
      "This category is not available for voting.",
      403
    );
  }

  const contestant = getContestant(category, contestantId);

  if (contestant.status !== "active") {
    throw createHttpError(
      "This contestant is not available for voting.",
      403
    );
  }

  try {
    const vote = await AwardVote.create({
      award: award._id,
      category: category._id,
      contestant: contestant._id,
      voter: member._id,
    });

    return {
      success: true,
      message: "Your vote has been recorded successfully.",
      vote: {
        id: vote._id,
        category: category.name,
        contestant: contestant.fullName,
        castAt: vote.castAt,
      },
    };
  } catch (error) {
    if (error.code === 11000) {
      throw createHttpError(
        "You have already voted in this category.",
        409
      );
    }

    throw error;
  }
};

/* =========================================================
   MEMBER — CHECK VOTING HISTORY
========================================================= */

export const getMyAwardVotingHistory = async ({
  voterId,
  awardId,
}) => {
  if (!isValidId(voterId) || !isValidId(awardId)) {
    throw createHttpError(
      "Invalid voting request.",
      400
    );
  }

  return AwardVote.find({
    voter: voterId,
    award: awardId,
  })
    .sort({ castAt: -1 })
    .lean();
};

/* =========================================================
   PUBLIC — GET RESULTS
========================================================= */

export const getAwardResults = async (awardId) => {
  const award = await getAwardById(awardId);

  if (
    award.status !== "published" &&
    award.status !== "closed"
  ) {
    throw createHttpError(
      "Results are not available.",
      403
    );
  }

  if (!award.voting.resultsPublished) {
    throw createHttpError(
      "Award results have not yet been published.",
      403
    );
  }

  const results = await AwardVote.aggregate([
    {
      $match: {
        award: award._id,
      },
    },
    {
      $group: {
        _id: {
          category: "$category",
          contestant: "$contestant",
        },
        votes: {
          $sum: 1,
        },
      },
    },
  ]);

  const resultMap = new Map();

  for (const item of results) {
    resultMap.set(
      `${item._id.category}_${item._id.contestant}`,
      item.votes
    );
  }

  return {
    award: {
      id: award._id,
      year: award.year,
      title: award.title,
    },

    categories: award.categories
      .filter((category) => category.status === "active")
      .map((category) => ({
        id: category._id,
        name: category.name,
        icon: category.icon,

        contestants: category.contestants
          .filter((contestant) => contestant.status === "active")
          .map((contestant) => ({
            id: contestant._id,
            fullName: contestant.fullName,
            position: contestant.position,
            county: contestant.county,
            profilePhoto: contestant.profilePhoto,

            votes:
              resultMap.get(
                `${category._id}_${contestant._id}`
              ) || 0,
          }))
          .sort((a, b) => b.votes - a.votes),
      })),
  };
};

/* =========================================================
   LIVE RESULTS — SHARED CALCULATION
========================================================= */

const calculateLiveAwardResults = async (award) => {
  const aggregatedVotes = await AwardVote.aggregate([
    {
      $match: {
        award: award._id,
      },
    },
    {
      $group: {
        _id: {
          category: "$category",
          contestant: "$contestant",
        },
        votes: { $sum: 1 },
        latestVoteAt: { $max: "$castAt" },
      },
    },
  ]);

  const voteMap = new Map();

  let latestVoteAt = null;

  for (const item of aggregatedVotes) {
    const key = `${item._id.category}_${item._id.contestant}`;

    voteMap.set(key, item.votes);

    if (
      item.latestVoteAt &&
      (!latestVoteAt ||
        item.latestVoteAt > latestVoteAt)
    ) {
      latestVoteAt = item.latestVoteAt;
    }
  }

  let totalVotes = 0;
  let totalContestants = 0;

  const categories = award.categories
    .filter((category) => category.status === "active")
    .map((category) => {
      const contestants = category.contestants
        .filter((contestant) => contestant.status === "active")
        .map((contestant) => ({
          id: contestant._id,
          fullName: contestant.fullName,
          position: contestant.position,
          county: contestant.county,
          profilePhoto: contestant.profilePhoto,
          votes:
            voteMap.get(
              `${category._id}_${contestant._id}`
            ) || 0,
        }))
        .sort((a, b) => b.votes - a.votes);

      const categoryVotes = contestants.reduce(
        (sum, contestant) => sum + contestant.votes,
        0
      );

      totalVotes += categoryVotes;
      totalContestants += contestants.length;

      let previousVotes = null;
      let previousRank = 0;

      const rankedContestants = contestants.map(
        (contestant, index) => {
          const rank =
            previousVotes === contestant.votes
              ? previousRank
              : index + 1;

          previousVotes = contestant.votes;
          previousRank = rank;

          return {
            ...contestant,
            rank,
            voteShare:
              categoryVotes > 0
                ? Number(
                    (
                      (contestant.votes / categoryVotes) *
                      100
                    ).toFixed(2)
                  )
                : 0,
            isLeading:
              contestants.length > 0 &&
              contestant.votes === contestants[0].votes,
          };
        }
      );

      return {
        id: category._id,
        name: category.name,
        icon: category.icon,
        totalVotes: categoryVotes,
        contestants: rankedContestants,
      };
    });

  return {
    award: {
      id: award._id,
      title: award.title,
      year: award.year,
      status: award.status,
    },

    voting: {
      enabled: award.voting?.enabled || false,
      opensAt: award.voting?.opensAt || null,
      closesAt: award.voting?.closesAt || null,
    },

    summary: {
      totalVotes,
      totalCategories: categories.length,
      totalContestants,
      lastVoteAt: latestVoteAt,
    },

    categories,

    lastUpdatedAt: new Date(),
  };
};

/* =========================================================
   PUBLIC — LIVE RESULTS
========================================================= */

export const getPublicLiveAwardResults = async (awardId) => {
  const award = await getAwardById(awardId);

  // Draft and unpublished awards must never expose results.
  if (
    award.status !== "published" &&
    award.status !== "closed"
  ) {
    throw createHttpError(
      "Live results are not available for this award.",
      403
    );
  }

  return calculateLiveAwardResults(award);
};

/* =========================================================
   ADMIN — LIVE RESULTS
========================================================= */

export const getAdminLiveAwardResults = async ({
  awardId,
  requestedBy,
}) => {
  ensureAdministrator(requestedBy);

  const award = await getAwardById(awardId);

  const results = await calculateLiveAwardResults(award);

  return {
    ...results,

    admin: {
      resultsPublished:
        award.voting?.resultsPublished || false,
      votingEnabled:
        award.voting?.enabled || false,
    },
  };
};


/* =========================================================
   ADMIN — PUBLISH RESULTS
========================================================= */

export const publishAwardResults = async ({
  awardId,
  published,
  updatedBy,
}) => {
  ensureAdministrator(updatedBy);

  const award = await getAwardById(awardId);

  if (typeof published !== "boolean") {
    throw createHttpError(
      "Published must be true or false.",
      400
    );
  }

  if (published && award.status !== "closed") {
    throw createHttpError(
      "Close the awards event before publishing results.",
      409
    );
  }

  award.voting.resultsPublished = published;
  award.updatedBy = updatedBy;

  await award.save();

  return award;
};
