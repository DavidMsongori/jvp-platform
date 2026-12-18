
import api from "./api";

/**
 * Fetch the existing public leadership hierarchy.
 *
 * The endpoint returns active leadership records grouped by
 * regional and county structures.
 */
export const getLeadershipHierarchy = async () => {
  const response = await api.get("/leaders/hierarchy");

  const payload = response?.data;

  return (
    payload?.data ||
    payload?.hierarchy ||
    payload ||
    {}
  );
};

/**
 * Fetch one leader's full public profile.
 */
export const getLeaderById = async (leaderId) => {
  if (!leaderId) {
    throw new Error("A leader ID is required.");
  }

  const response = await api.get(
    `/leaders/${encodeURIComponent(leaderId)}`
  );

  const payload = response?.data;

  return (
    payload?.data ||
    payload?.leader ||
    payload ||
    null
  );
};
