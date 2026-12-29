import api from "./api";

/* ==========================================================
   LEADERSHIP ANNOUNCEMENTS — MEMBER FEED
========================================================== */

export const getLeadershipAnnouncements = async (params = {}) => {
  const response = await api.get(
    "/announcements/leadership",
    { params }
  );

  return response.data;
};

export const getLeadershipAnnouncementById = async (
  announcementId
) => {
  const response = await api.get(
    `/announcements/leadership/${announcementId}`
  );

  return response.data;
};

export const markLeadershipAnnouncementAsRead = async (
  announcementId
) => {
  const response = await api.post(
    `/announcements/leadership/${announcementId}/read`
  );

  return response.data;
};

/* ==========================================================
   ANNOUNCEMENT ADMINISTRATION
========================================================== */

export const getAdminAnnouncements = async (params = {}) => {
  const response = await api.get(
    "/announcements/admin",
    { params }
  );

  return response.data;
};

export const createAnnouncement = async (
  announcementData
) => {
  const response = await api.post(
    "/announcements",
    announcementData
  );

  return response.data;
};

export const updateAnnouncement = async (
  announcementId,
  announcementData
) => {
  const response = await api.put(
    `/announcements/${announcementId}`,
    announcementData
  );

  return response.data;
};

export const publishAnnouncement = async (
  announcementId
) => {
  const response = await api.patch(
    `/announcements/${announcementId}/publish`
  );

  return response.data;
};

export const archiveAnnouncement = async (
  announcementId
) => {
  const response = await api.patch(
    `/announcements/${announcementId}/archive`
  );

  return response.data;
};

export const deleteAnnouncement = async (
  announcementId
) => {
  const response = await api.delete(
    `/announcements/${announcementId}`
  );

  return response.data;
};

export const getAnnouncementReadStats = async (
  announcementId
) => {
  const response = await api.get(
    `/announcements/${announcementId}/read-stats`
  );

  return response.data;
};
