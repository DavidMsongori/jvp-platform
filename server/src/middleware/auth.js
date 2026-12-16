
import User from "../models/User.js";
import Member from "../models/Member.js";

import { verifyToken } from "../utils/jwt.js";

/* ==========================================================
   NORMAL APPLICATION AUTHENTICATION
========================================================== */

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing.",
      });
    }

    /* ==========================================
       VERIFY NORMAL ACCESS TOKEN
    ========================================== */

    const decoded = verifyToken(token);

    /*
     * Reject restricted or non-access tokens.
     *
     * Tokens created before this update have no
     * tokenType. We temporarily accept those for
     * backward compatibility.
     */

    if (
      decoded.tokenType &&
      decoded.tokenType !== "ACCESS"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid application access token.",
      });
    }

    if (!decoded.id || decoded.purpose) {
      return res.status(401).json({
        success: false,
        message: "Invalid application access token.",
      });
    }

    /* ==========================================
       FIND USER
    ========================================== */

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    /* ==========================================
       ACCOUNT STATUS
    ========================================== */

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    /* ==========================================
       FIND MEMBER PROFILE
    ========================================== */

    const member = await Member.findOne({
      user: user._id,
    });

    /* ==========================================
       ATTACH AUTH DATA
    ========================================== */

    req.user = user;
    req.member = member;
    req.token = token;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

export default auth;
