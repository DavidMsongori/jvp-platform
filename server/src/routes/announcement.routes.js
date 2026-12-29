
import express from "express";

import auth from "../middleware/auth.js";
import authorize from "../middleware/authorize.js";

import {
  createAnnouncementController,
  updateAnnouncementController,
  publishAnnouncementController,
  archiveAnnouncementController,
  deleteAnnouncementController,
  getAdminAnnouncementsController,
  getLeadershipAnnouncementsController,
  getLeadershipAnnouncementByIdController,
  markAnnouncementAsReadController,
  getAnnouncementReadStatsController,
} from "../controllers/announcement.controller.js";

/* ==========================================================
   ROUTER
========================================================== */

const router = express.Router();

/* ==========================================================
   ADMIN AUTHORIZATION
========================================================== */

const adminOnly = authorize(
  "admin",
  "super_admin"
);

/* ==========================================================
   LEADERSHIP WORKSPACE
========================================================== */

/*
 * These routes require authentication.
 *
 * The service additionally checks that the user has
 * an active, member-linked leadership appointment and
 * that the announcement matches their audience.
 */

router.get(
  "/leadership",
  auth,
  getLeadershipAnnouncementsController
);

router.get(
  "/leadership/:announcementId",
  auth,
  getLeadershipAnnouncementByIdController
);

router.post(
  "/leadership/:announcementId/read",
  auth,
  markAnnouncementAsReadController
);

/* ==========================================================
   ADMIN MANAGEMENT
========================================================== */

/*
 * Only administrators can create and manage announcements.
 */

router.post(
  "/",
  auth,
  adminOnly,
  createAnnouncementController
);

router.get(
  "/admin",
  auth,
  adminOnly,
  getAdminAnnouncementsController
);

router.put(
  "/:announcementId",
  auth,
  adminOnly,
  updateAnnouncementController
);

router.patch(
  "/:announcementId/publish",
  auth,
  adminOnly,
  publishAnnouncementController
);

router.patch(
  "/:announcementId/archive",
  auth,
  adminOnly,
  archiveAnnouncementController
);

router.delete(
  "/:announcementId",
  auth,
  adminOnly,
  deleteAnnouncementController
);

/* ==========================================================
   READERSHIP STATISTICS
========================================================== */

router.get(
  "/:announcementId/read-stats",
  auth,
  adminOnly,
  getAnnouncementReadStatsController
);

/* ==========================================================
   EXPORT
========================================================== */

export default router;
