
import bcrypt from "bcrypt";

import User from "../models/User.js";
import Member from "../models/Member.js";

import AppError from "../utils/AppError.js";

import {
  generateAwardVotingToken,
} from "../utils/jwt.js";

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

export const verifyAwardVoter = async ({ phone, password }) => {
  const normalizedPhone = normalizePhone(phone);

  if (!normalizedPhone) {
    throw new AppError(400, "Phone number is required.");
  }

  if (
    typeof password !== "string" ||
    !password
  ) {
    throw new AppError(400, "Password is required.");
  }

  const member = await Member.findOne({
    phone: normalizedPhone,
  });

  if (!member) {
    throw new AppError(
      404,
      "No JVP membership was found with this phone number. Please register first."
    );
  }

  if (!member.accountActivated) {
    throw new AppError(
      403,
      "Your membership account has not been activated. Please activate your account before voting."
    );
  }

  if (!member.user) {
    throw new AppError(
      403,
      "Your membership is not linked to an active login account. Please contact the Secretariat."
    );
  }

  const user = await User.findById(member.user)
    .select("+password");

  if (!user) {
    throw new AppError(
      403,
      "Your member account could not be verified. Please contact the Secretariat."
    );
  }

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

  const passwordMatches = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatches) {
    throw new AppError(
      401,
      "Invalid phone number or password."
    );
  }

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
