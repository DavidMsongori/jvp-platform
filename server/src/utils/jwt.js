
import jwt from "jsonwebtoken";

/* ==========================================
   CONFIG
========================================== */

const JWT_SECRET = process.env.JWT_SECRET;

const JWT_EXPIRES_IN =
  process.env.JWT_EXPIRES_IN || "7d";

const PASSWORD_SETUP_EXPIRES_IN =
  process.env.PASSWORD_SETUP_EXPIRES_IN || "15m";

const AWARD_VOTING_JWT_SECRET =
  process.env.AWARD_VOTING_JWT_SECRET;

const AWARD_VOTING_EXPIRES_IN =
  process.env.AWARD_VOTING_EXPIRES_IN || "15m";

/* ==========================================
   VALIDATE JWT CONFIG
========================================== */

const ensureJwtSecret = () => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }
};

const ensureAwardVotingSecret = () => {
  if (!AWARD_VOTING_JWT_SECRET) {
    throw new Error(
      "AWARD_VOTING_JWT_SECRET is not configured."
    );
  }
};

/* ==========================================
   GENERATE NORMAL ACCESS TOKEN
========================================== */

export const generateToken = (userId) => {
  ensureJwtSecret();

  return jwt.sign(
    {
      id: userId,
      tokenType: "ACCESS",
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
    }
  );
};

/* ==========================================
   VERIFY NORMAL ACCESS TOKEN
========================================== */

export const verifyToken = (token) => {
  ensureJwtSecret();

  return jwt.verify(token, JWT_SECRET);
};

/* ==========================================
   GENERATE PASSWORD SETUP TOKEN
========================================== */

export const generatePasswordSetupToken = (memberId) => {
  ensureJwtSecret();

  return jwt.sign(
    {
      memberId,
      purpose: "PASSWORD_SETUP",
    },
    JWT_SECRET,
    {
      expiresIn: PASSWORD_SETUP_EXPIRES_IN,
    }
  );
};

/* ==========================================
   VERIFY PASSWORD SETUP TOKEN
========================================== */

export const verifyPasswordSetupToken = (token) => {
  ensureJwtSecret();

  const decoded = jwt.verify(token, JWT_SECRET);

  if (decoded.purpose !== "PASSWORD_SETUP") {
    throw new Error("Invalid password setup token.");
  }

  if (!decoded.memberId) {
    throw new Error(
      "Password setup token is missing member information."
    );
  }

  return decoded;
};

/* ==========================================
   GENERATE AWARDS VOTING TOKEN
========================================== */

export const generateAwardVotingToken = ({
  userId,
  memberId,
}) => {
  ensureAwardVotingSecret();

  if (!userId || !memberId) {
    throw new Error(
      "User and member IDs are required for voting authentication."
    );
  }

  return jwt.sign(
    {
      id: userId,
      memberId,
      tokenType: "AWARD_VOTE",
    },
    AWARD_VOTING_JWT_SECRET,
    {
      expiresIn: AWARD_VOTING_EXPIRES_IN,
    }
  );
};

/* ==========================================
   VERIFY AWARDS VOTING TOKEN
========================================== */

export const verifyAwardVotingToken = (token) => {
  ensureAwardVotingSecret();

  const decoded = jwt.verify(
    token,
    AWARD_VOTING_JWT_SECRET
  );

  if (decoded.tokenType !== "AWARD_VOTE") {
    throw new Error("Invalid awards voting token.");
  }

  if (!decoded.id || !decoded.memberId) {
    throw new Error(
      "Voting token is missing member information."
    );
  }

  return decoded;
};
