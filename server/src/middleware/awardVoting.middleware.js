
import User from "../models/User.js";
import Member from "../models/Member.js";
import { verifyAwardVotingToken } from "../utils/jwt.js";

const awardVotingAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Voting authentication required.",
    });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Voting session token is missing.",
    });
  }

  let decoded;

  // Verify the dedicated Awards voting token.
  try {
    decoded = verifyAwardVotingToken(token);

    if (!decoded?.id || !decoded?.memberId) {
      return res.status(401).json({
        success: false,
        message: "Invalid voting session.",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Your voting session is invalid or has expired. Please verify your account again.",
    });
  }

  try {
    // Password is select:false in the User model.
    const user = await User.findById(decoded.id).select("+password");

    if (
      !user ||
      !user.isActive ||
      !user.emailVerified ||
      !user.password ||
      user.accountLocked
    ) {
      return res.status(403).json({
        success: false,
        message: "Your account is not eligible to vote.",
      });
    }

    // Confirm that the token belongs to the same activated member.
    const member = await Member.findOne({
      _id: decoded.memberId,
      user: user._id,
      accountActivated: true,
    });

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "An activated member account is required to vote.",
      });
    }

    req.user = user;
    req.member = member;
    req.token = token;
    req.votingSession = true;

    return next();
  } catch (error) {
    return next(error);
  }
};

export default awardVotingAuth;
