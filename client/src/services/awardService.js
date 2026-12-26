import api from "./api";

/**
 * JVP Coastal Youth Excellence Awards API service.
 *
 * Uses the existing Axios instance for API requests.
 * Member voting requests use the dedicated Awards Voting JWT.
 * Contestant management supports both JSON and multipart uploads.
 */

// =======================================================
// HELPERS
// =======================================================

const votingConfig = (token) => {
  if (!token) {
    throw new Error("A verified voting session is required.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

/**
 * Detect FormData without assuming every request is multipart.
 *
 * Axios/browser will automatically add the correct multipart
 * Content-Type boundary when FormData is supplied.
 */
const isFormData = (data) =>
  typeof FormData !== "undefined" && data instanceof FormData;

// =======================================================
// PUBLIC — AWARDS
// =======================================================

/**
 * Fetch published awards.
 */
export const getPublicAwards = async () => {
  const response = await api.get("/awards");
  return response.data;
};

/**
 * Fetch a published award and its active categories/contestants.
 */
export const getPublicAwardById = async (awardId) => {
  const response = await api.get(`/awards/${awardId}`);
  return response.data;
};

// =======================================================
// PUBLIC — MEMBER VOTER VERIFICATION
// =======================================================

/**
 * Verify a JVP member using registered email or phone
 * and account password.
 *
 * Returns a dedicated Awards Voting JWT.
 */
export const verifyAwardVoter = async ({
  identifier,
  password,
}) => {
  const response = await api.post("/awards/voter/verify", {
    identifier: identifier.trim(),
    password,
  });

  return response.data;
};

// =======================================================
// MEMBER — VOTING
// =======================================================

/**
 * Cast one vote for a contestant in a category.
 *
 * The voter identity is obtained from the voting token,
 * never supplied in the request body.
 */
export const castAwardVote = async (
  awardId,
  categoryId,
  contestantId,
  votingToken
) => {
  const response = await api.post(
    `/awards/${awardId}/categories/${categoryId}/vote`,
    { contestantId },
    votingConfig(votingToken)
  );

  return response.data;
};

/**
 * Retrieve the verified member's voting history for an award.
 */
export const getMyAwardVotingHistory = async (
  awardId,
  votingToken
) => {
  const response = await api.get(
    `/awards/${awardId}/my-votes`,
    votingConfig(votingToken)
  );

  return response.data;
};

// =======================================================
// PUBLIC — AWARD RESULTS
// =======================================================

/**
 * Fetch results when they have been published.
 */
export const getAwardResults = async (awardId) => {
  const response = await api.get(`/awards/${awardId}/results`);
  return response.data;
};

/**
 * Fetch public live award results.
 */
export const getPublicLiveAwardResults = async (awardId) => {
  const response = await api.get(
    `/awards/${awardId}/results/live`
  );

  return response.data;
};

/**
 * Fetch administrative live award results.
 */
export const getAdminLiveAwardResults = async (awardId) => {
  const response = await api.get(
    `/awards/admin/${awardId}/results/live`
  );

  return response.data;
};

// =======================================================
// ADMIN / SECRETARIAT — AWARD MANAGEMENT
// =======================================================

/**
 * Fetch all awards, including drafts.
 */
export const getAdminAwards = async () => {
  const response = await api.get("/awards/admin");
  return response.data;
};

/**
 * Fetch one award for administration.
 */
export const getAdminAwardById = async (awardId) => {
  const response = await api.get(`/awards/admin/${awardId}`);
  return response.data;
};

/**
 * Create an award.
 */
export const createAward = async (awardData) => {
  const response = await api.post("/awards/admin", awardData);
  return response.data;
};

/**
 * Update award title and description.
 */
export const updateAward = async (awardId, awardData) => {
  const response = await api.patch(
    `/awards/admin/${awardId}`,
    awardData
  );

  return response.data;
};

/**
 * Change award status.
 */
export const updateAwardStatus = async (awardId, status) => {
  const response = await api.patch(
    `/awards/admin/${awardId}/status`,
    { status }
  );

  return response.data;
};

// =======================================================
// ADMIN / SECRETARIAT — CATEGORY MANAGEMENT
// =======================================================

/**
 * Create a category within an award.
 */
export const createAwardCategory = async (awardId, categoryData) => {
  const response = await api.post(
    `/awards/admin/${awardId}/categories`,
    categoryData
  );

  return response.data;
};

/**
 * Update a category.
 */
export const updateAwardCategory = async (
  awardId,
  categoryId,
  categoryData
) => {
  const response = await api.patch(
    `/awards/admin/${awardId}/categories/${categoryId}`,
    categoryData
  );

  return response.data;
};

/**
 * Delete a category.
 */
export const deleteAwardCategory = async (awardId, categoryId) => {
  const response = await api.delete(
    `/awards/admin/${awardId}/categories/${categoryId}`
  );

  return response.data;
};

// =======================================================
// ADMIN / SECRETARIAT — CONTESTANT MANAGEMENT
// =======================================================

/**
 * Manually add a contestant to a category.
 *
 * Accepts:
 * - A regular JavaScript object for JSON requests.
 * - FormData when uploading a contestant profile photo.
 *
 * For FormData, the photo field should be named "photo".
 * Do not manually set the multipart Content-Type header.
 */
export const addAwardContestant = async (
  awardId,
  categoryId,
  contestantData
) => {
  const config = isFormData(contestantData)
    ? {}
    : {
        headers: {
          "Content-Type": "application/json",
        },
      };

  const response = await api.post(
    `/awards/admin/${awardId}/categories/${categoryId}/contestants`,
    contestantData,
    config
  );

  return response.data;
};

/**
 * Update contestant information, status, or profile photo.
 *
 * Accepts:
 * - A regular JavaScript object for JSON requests.
 * - FormData when uploading or removing a contestant profile photo.
 *
 * For FormData:
 * - "photo" contains a newly selected image.
 * - "profilePhoto" can be an empty string to request photo removal.
 * - Omit both fields to preserve the existing photo.
 *
 * Do not manually set the multipart Content-Type header.
 */
export const updateAwardContestant = async (
  awardId,
  categoryId,
  contestantId,
  contestantData
) => {
  const config = isFormData(contestantData)
    ? {}
    : {
        headers: {
          "Content-Type": "application/json",
        },
      };

  const response = await api.patch(
    `/awards/admin/${awardId}/categories/${categoryId}/contestants/${contestantId}`,
    contestantData,
    config
  );

  return response.data;
};

/**
 * Remove a contestant from a category.
 */
export const removeAwardContestant = async (
  awardId,
  categoryId,
  contestantId
) => {
  const response = await api.delete(
    `/awards/admin/${awardId}/categories/${categoryId}/contestants/${contestantId}`
  );

  return response.data;
};

// =======================================================
// ADMIN / SECRETARIAT — VOTING SETTINGS
// =======================================================

/**
 * Configure voting availability and voting window.
 */
export const updateAwardVotingSettings = async (
  awardId,
  settings
) => {
  const response = await api.patch(
    `/awards/admin/${awardId}/voting`,
    settings
  );

  return response.data;
};

// =======================================================
// ADMIN / SECRETARIAT — RESULTS
// =======================================================

/**
 * Publish or unpublish award results.
 */
export const publishAwardResults = async (
  awardId,
  published
) => {
  const response = await api.patch(
    `/awards/admin/${awardId}/results/publish`,
    { published }
  );

  return response.data;
};

// =======================================================
// DEFAULT EXPORT
// =======================================================

const awardService = {
  getPublicAwards,
  getPublicAwardById,
  verifyAwardVoter,
  castAwardVote,
  getMyAwardVotingHistory,
  getAwardResults,
  getPublicLiveAwardResults,
  getAdminLiveAwardResults,

  getAdminAwards,
  getAdminAwardById,
  createAward,
  updateAward,
  updateAwardStatus,

  createAwardCategory,
  updateAwardCategory,
  deleteAwardCategory,

  addAwardContestant,
  updateAwardContestant,
  removeAwardContestant,

  updateAwardVotingSettings,
  publishAwardResults,
};

export default awardService;