
import express from "express";

import * as awardController from "../controllers/award.controller.js";

import auth from "../middleware/auth.js";
import authorize from "../middleware/authorize.js";
import awardVotingAuth from "../middleware/awardVoting.middleware.js";

import { uploadSingle } from "../middleware/upload.js";

const router = express.Router();

const adminAuth = [
  auth,
  authorize("admin", "super_admin"),
];

/* ==========================================================
   PUBLIC — MEMBER VERIFICATION
========================================================== */

router.post(
  "/voter/verify",
  awardController.verifyAwardVoterController
);

/* ==========================================================
   ADMIN / SECRETARIAT — AWARD EVENTS
   IMPORTANT: Keep these before generic public routes.
========================================================== */

// List all awards, including drafts and closed events
router.get(
  "/admin",
  ...adminAuth,
  awardController.getAdminAwards
);

// Create an award event
router.post(
  "/admin",
  ...adminAuth,
  awardController.createAward
);

// Get an award for administration
router.get(
  "/admin/:awardId",
  ...adminAuth,
  awardController.getAdminAwardById
);

// Update award details
router.patch(
  "/admin/:awardId",
  ...adminAuth,
  awardController.updateAward
);

// Publish, close or change award status
router.patch(
  "/admin/:awardId/status",
  ...adminAuth,
  awardController.updateAwardStatus
);

/* ==========================================================
   ADMIN / SECRETARIAT — CATEGORY MANAGEMENT
========================================================== */

// Create category
router.post(
  "/admin/:awardId/categories",
  ...adminAuth,
  awardController.createAwardCategory
);

// Update category
router.patch(
  "/admin/:awardId/categories/:categoryId",
  ...adminAuth,
  awardController.updateAwardCategory
);

// Delete category
router.delete(
  "/admin/:awardId/categories/:categoryId",
  ...adminAuth,
  awardController.deleteAwardCategory
);

/* ==========================================================
   ADMIN / SECRETARIAT — CONTESTANT MANAGEMENT
========================================================== */

// Manually add contestant with optional profile photo
router.post(
  "/admin/:awardId/categories/:categoryId/contestants",
  ...adminAuth,
  uploadSingle("photo"),
  awardController.addAwardContestant
);

// Update contestant details with optional profile photo
router.patch(
  "/admin/:awardId/categories/:categoryId/contestants/:contestantId",
  ...adminAuth,
  uploadSingle("photo"),
  awardController.updateAwardContestant
);

// Remove contestant
router.delete(
  "/admin/:awardId/categories/:categoryId/contestants/:contestantId",
  ...adminAuth,
  awardController.removeAwardContestant
);

/* ==========================================================
   ADMIN / SECRETARIAT — VOTING SETTINGS
========================================================== */

router.patch(
  "/admin/:awardId/voting",
  ...adminAuth,
  awardController.updateAwardVotingSettings
);

/* ==========================================================
   ADMIN / SECRETARIAT — RESULTS
========================================================== */

router.patch(
  "/admin/:awardId/results/publish",
  ...adminAuth,
  awardController.publishAwardResults
);

router.get(
  "/admin/:awardId/results/live",
  ...adminAuth,
  awardController.getAdminLiveAwardResults
);

/* ==========================================================
   MEMBER — VOTING
========================================================== */

// Cast one vote per category
router.post(
  "/:awardId/categories/:categoryId/vote",
  awardVotingAuth,
  awardController.castAwardVote
);

// View authenticated member's voting history
router.get(
  "/:awardId/my-votes",
  awardVotingAuth,
  awardController.getMyAwardVotingHistory
);

/* ==========================================================
   PUBLIC — AWARDS
========================================================== */

// List published award events
router.get(
  "/",
  awardController.getPublicAwards
);

// Public results, subject to publication checks
router.get(
  "/:awardId/results",
  awardController.getAwardResults
);

router.get(
  "/:awardId/results/live",
  awardController.getPublicLiveAwardResults
);

// Get one published award and its active categories/contestants
// Keep this generic route last.
router.get(
  "/:awardId",
  awardController.getPublicAwardById
);

export default router;
