
import * as awardService from "../services/award.service.js";
import { verifyAwardVoter } from "../services/awardVotingAuth.service.js";

/* =======================================================
   PUBLIC — AWARDS
======================================================= */

// List published awards
export const getPublicAwards = async (req, res, next) => {
  try {
    const awards = await awardService.getPublicAwards();

    return res.status(200).json({
      success: true,
      data: awards,
    });
  } catch (error) {
    next(error);
  }
};

// Get one published award
export const getPublicAwardById = async (req, res, next) => {
  try {
    const award = await awardService.getPublicAwardById(
      req.params.awardId
    );

    return res.status(200).json({
      success: true,
      data: award,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   PUBLIC — MEMBER VERIFICATION
======================================================= */

// Verify member using registered email or phone and password
export const verifyAwardVoterController = async (
  req,
  res,
  next
) => {
  try {
    const result = await verifyAwardVoter({
      identifier: req.body.identifier,
      password: req.body.password,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      token: result.token,
      expiresIn: result.expiresIn,
      member: result.member,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   MEMBER — VOTING
======================================================= */

// Cast a vote using the verified member identity.
// Never accept voterId from the frontend.
export const castAwardVote = async (req, res, next) => {
  try {
    if (!req.member?._id) {
      return res.status(401).json({
        success: false,
        message: "Verified member voting session required.",
      });
    }

    const result = await awardService.castAwardVote({
      awardId: req.params.awardId,
      categoryId: req.params.categoryId,
      contestantId: req.body.contestantId,
      voterId: req.member._id,
    });

    return res.status(201).json({
      success: true,
      message: "Your vote has been recorded successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get the verified member's voting history
export const getMyAwardVotingHistory = async (req, res, next) => {
  try {
    if (!req.member?._id) {
      return res.status(401).json({
        success: false,
        message: "Verified member voting session required.",
      });
    }

    const history = await awardService.getMyAwardVotingHistory({
      awardId: req.params.awardId,
      voterId: req.member._id,
    });

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   ADMIN / SECRETARIAT — AWARD MANAGEMENT
======================================================= */

// List all awards, including drafts and closed events
export const getAdminAwards = async (req, res, next) => {
  try {
    const awards = await awardService.getAdminAwards();

    return res.status(200).json({
      success: true,
      data: awards,
    });
  } catch (error) {
    next(error);
  }
};

// Get one award for administration
export const getAdminAwardById = async (req, res, next) => {
  try {
    const award = await awardService.getAdminAwardById(
      req.params.awardId
    );

    return res.status(200).json({
      success: true,
      data: award,
    });
  } catch (error) {
    next(error);
  }
};

// Create an award event
export const createAward = async (req, res, next) => {
  try {
    const award = await awardService.createAward({
      ...req.body,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Award event created successfully.",
      data: award,
    });
  } catch (error) {
    next(error);
  }
};

// Update award event details
export const updateAward = async (req, res, next) => {
  try {
    const award = await awardService.updateAward({
      awardId: req.params.awardId,
      ...req.body,
      updatedBy: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Award event updated successfully.",
      data: award,
    });
  } catch (error) {
    next(error);
  }
};

// Publish, close, or change award status
export const updateAwardStatus = async (req, res, next) => {
  try {
    const award = await awardService.updateAwardStatus({
      awardId: req.params.awardId,
      status: req.body.status,
      updatedBy: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Award status updated successfully.",
      data: award,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   ADMIN / SECRETARIAT — CATEGORY MANAGEMENT
======================================================= */

// Create category
export const createAwardCategory = async (req, res, next) => {
  try {
    const category = await awardService.createAwardCategory({
      awardId: req.params.awardId,
      ...req.body,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Award category created successfully.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Update category
export const updateAwardCategory = async (req, res, next) => {
  try {
    const category = await awardService.updateAwardCategory({
      awardId: req.params.awardId,
      categoryId: req.params.categoryId,
      ...req.body,
      updatedBy: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Award category updated successfully.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Delete category
export const deleteAwardCategory = async (req, res, next) => {
  try {
    const result = await awardService.deleteAwardCategory({
      awardId: req.params.awardId,
      categoryId: req.params.categoryId,
    });

    return res.status(200).json({
      success: true,
      message:
        result.message ||
        "Award category deleted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   ADMIN / SECRETARIAT — CONTESTANT MANAGEMENT
======================================================= */

// Manually add a contestant
// Manually add a contestant
export const addAwardContestant = async (req, res, next) => {
  try {
    const contestant = await awardService.addAwardContestant({
      awardId: req.params.awardId,
      categoryId: req.params.categoryId,
      ...req.body,
      photoFile: req.file || null,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Contestant added successfully.",
      data: contestant,
    });
  } catch (error) {
    next(error);
  }
};

// Update contestant details
// Update contestant details
export const updateAwardContestant = async (req, res, next) => {
  try {
    const contestant = await awardService.updateAwardContestant({
      awardId: req.params.awardId,
      categoryId: req.params.categoryId,
      contestantId: req.params.contestantId,
      ...req.body,
      photoFile: req.file || null,
      updatedBy: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Contestant updated successfully.",
      data: contestant,
    });
  } catch (error) {
    next(error);
  }
};

// Remove contestant
export const removeAwardContestant = async (req, res, next) => {
  try {
    const result = await awardService.removeAwardContestant({
      awardId: req.params.awardId,
      categoryId: req.params.categoryId,
      contestantId: req.params.contestantId,
    });

    return res.status(200).json({
      success: true,
      message:
        result.message ||
        "Contestant removed successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   ADMIN / SECRETARIAT — VOTING SETTINGS
======================================================= */

export const updateAwardVotingSettings = async (req, res, next) => {
  try {
    const award = await awardService.updateAwardVotingSettings({
      awardId: req.params.awardId,
      ...req.body,
      updatedBy: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Voting settings updated successfully.",
      data: award,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   PUBLIC — AWARD RESULTS
======================================================= */

// Service enforces the resultsPublished restriction
export const getAwardResults = async (req, res, next) => {
  try {
    const results = await awardService.getAwardResults(
      req.params.awardId
    );

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   PUBLIC — LIVE AWARD RESULTS
======================================================= */

export const getPublicLiveAwardResults = async (
  req,
  res,
  next
) => {
  try {
    const results =
      await awardService.getPublicLiveAwardResults(
        req.params.awardId
      );

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   ADMIN — LIVE AWARD RESULTS
======================================================= */

export const getAdminLiveAwardResults = async (
  req,
  res,
  next
) => {
  try {
    const results =
      await awardService.getAdminLiveAwardResults({
        awardId: req.params.awardId,
        requestedBy: req.user._id,
      });

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

/* =======================================================
   ADMIN / SECRETARIAT — PUBLISH RESULTS
======================================================= */

export const publishAwardResults = async (req, res, next) => {
  try {
    const result = await awardService.publishAwardResults({
      awardId: req.params.awardId,
      published: true,
      updatedBy: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Award results published successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
