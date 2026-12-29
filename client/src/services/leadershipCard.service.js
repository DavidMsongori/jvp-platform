
import api from "./api";

/* ==========================================================
   MY LEADERSHIP CARD
========================================================== */

const getMyLeadershipCard = async () => {
  const response = await api.get("/leadership-card/me");
  return response.data;
};

/* ==========================================================
   GET LEADERSHIP CARD BY LEADER ID
========================================================== */

const getLeadershipCard = async (leaderId) => {
  const response = await api.get(
    `/leadership-card/${leaderId}`
  );

  return response.data;
};

/* ==========================================================
   REGENERATE LEADERSHIP CARD
========================================================== */

const regenerateLeadershipCard = async (leaderId) => {
  const response = await api.post(
    `/leadership-card/${leaderId}/regenerate`
  );

  return response.data;
};

/* ==========================================================
   PUBLIC VERIFICATION
========================================================== */

const verifyLeadershipCard = async (code) => {
  const response = await api.get(
    `/leadership-card/verify/${encodeURIComponent(code)}`
  );

  return response.data;
};

const getPublicLeadershipCard = async (code) => {
  const response = await api.get(
    `/leadership-card/public/${encodeURIComponent(code)}`
  );

  return response.data;
};

/* ==========================================================
   SERVICE EXPORT
========================================================== */

const leadershipCardService = {
  getMyLeadershipCard,
  getLeadershipCard,
  regenerateLeadershipCard,
  verifyLeadershipCard,
  getPublicLeadershipCard,
};

export default leadershipCardService;
