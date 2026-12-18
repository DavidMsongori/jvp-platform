
import bcrypt from "bcrypt";

import User from "../models/User.js";
import Member from "../models/Member.js";

import AppError from "../utils/AppError.js";

import {
  generateAwardVotingToken,
} from "../utils/jwt.js";

/* ============================================================
   NORMALIZE PHONE NUMBER
============================================================ */

const normalizePhone = (phone) => {
  if (!phone) return "";

  let normalized = String(phone)
    .trim()
    .replace(/\s+/g, "")
    .replace(/-/g, "")
    .replace(/^\+/, "");

  if (
    normalized.startsWith("07") ||
    normalized.startsWith("01")
  ) {
    normalized = `254${normalized.slice(1)}`;
  }

  return normalized;
};

/* ============================================================
   VERIFY AWARD VOTER
   Accepts registered email OR phone number.
============================================================ */

export const verifyAwardVoter = async ({
  identifier,
  password,
}) => {
  if (
    typeof identifier !== "string" ||
    !identifier.trim()
  ) {
    throw new AppError(
      400,
      "Registered email address or phone number is required."
    );
  }

  if (
    typeof password !== "string" ||
    !password
  ) {
    throw new AppError(400, "Password is required.");
  }

  const cleanIdentifier = identifier.trim();

  let user = null;
  let member = null;

  /* ----------------------------------------------------------
     EMAIL VERIFICATION
  ---------------------------------------------------------- */

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    cleanIdentifier
  );

  if (isEmail) {
    const normalizedEmail = cleanIdentifier.toLowerCase();

    user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (user) {
      member = await Member.findOne({
        user: user._id,
      });
    }
  } else {
    /* --------------------------------------------------------
       PHONE VERIFICATION
    -------------------------------------------------------- */

    const normalizedPhone = normalizePhone(
      cleanIdentifier
    );

    if (!normalizedPhone) {
      throw new AppError(
        400,
        "Please enter a valid registered email address or phone number."
      );
    }

    member = await Member.findOne({
      phone: normalizedPhone,
    });

    if (member?.user) {
      user = await User.findById(member.user)
        .select("+password");
    }
  }

  /* ----------------------------------------------------------
     MEMBER RECORD CHECK
  ---------------------------------------------------------- */

  if (!member) {
    throw new AppError(
      404,
      "No JVP membership was found with the supplied email address or phone number. Please register first."
    );
  }

  /* ----------------------------------------------------------
     ACTIVATION CHECK
  ---------------------------------------------------------- */

  if (!member.accountActivated) {
    throw new AppError(
      403,
      "Your membership account has not been activated. Please activate your account before voting."
    );
  }

  if (!member.user) {
    throw new AppError(
      403,
      "Your membership is not linked to a login account. Please contact the Secretariat."
    );
  }

  if (!user) {
    throw new AppError(
      403,
      "Your member account could not be verified. Please contact the Secretariat."
    );
  }

  /* ----------------------------------------------------------
     ACCOUNT STATUS CHECK
  ---------------------------------------------------------- */

  if (
    user.accountLocked ||
    !user.isActive ||
    !user.emailVerified
  ) {
    throw new AppError(
      403,
      "Your account is currently unavailable for voting. Please contact the Secretariat."
    );
  }

  if (!user.password) {
    throw new AppError(
      403,
      "Please complete your account activation before voting."
    );
  }

  /* ----------------------------------------------------------
     PASSWORD VERIFICATION
  ---------------------------------------------------------- */

  const passwordMatches = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatches) {
    throw new AppError(
      401,
      "Invalid email/phone number or password."
    );
  }

  /* ----------------------------------------------------------
     GENERATE AWARD-SPECIFIC VOTING TOKEN
  ---------------------------------------------------------- */

  const votingToken = generateAwardVotingToken({
    userId: user._id.toString(),
    memberId: member._id.toString(),
  });

  return {
    success: true,

    message: "Member successfully verified.",

    token: votingToken,

    expiresIn: 900,

    member: {
      id: member._id,
      memberNumber: member.memberNumber,
      firstName: member.firstName,
      middleName: member.middleName,
      lastName: member.lastName,
      county: member.county,
      profilePhoto: member.profilePhoto,
    },
  };
};
