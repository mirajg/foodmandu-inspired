import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import User from "../models/user.model.js";

const passwordRounds = 12;

const accessTokenCookieOptions = () => {
  const isProduction = env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
};

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  partnerStatus: user.partnerStatus,
  restaurantName: user.restaurantName,
  address: user.address,
  avatar: user.avatar,
});

const createToken = (user) =>
  jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: "1d",
  });

const sendAuthResponse = (res, status, message, user) => {
  const token = createToken(user);

  return res
    .status(status)
    .cookie("accessToken", token, {
      ...accessTokenCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    })
    .json({ message, user: publicUser(user) });
};

const logoutLogic = (req, res) =>
  res
    .clearCookie("accessToken", accessTokenCookieOptions())
    .status(200)
    .json({ message: "Logout successful." });

const respondWithError = (res, error, action) => {
  if (error?.code === 11000) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: "Please provide valid user details." });
  }

  console.error(`${action} failed:`, error);
  return res.status(500).json({ message: "Internal server error." });
};

const registerAccount = (role) => async (req, res) => {
  const { name, email, phone, password, avatar, restaurantName, address } = req.body ?? {};
  const isPartner = role === "partner";

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof password !== "string" ||
    (avatar !== undefined && typeof avatar !== "string") ||
    (isPartner && (typeof restaurantName !== "string" || typeof address !== "string"))
  ) {
    return res.status(400).json({
      message: isPartner
        ? "Name, email, phone, password, restaurant name, and address are required."
        : "Name, email, phone, and password are required.",
    });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();
  const normalizedRestaurantName = restaurantName?.trim();
  const normalizedAddress = address?.trim();

  if (
    normalizedName.length < 2 ||
    normalizedName.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    normalizedPhone.length === 0 ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    (isPartner &&
      (normalizedRestaurantName.length < 2 ||
        normalizedRestaurantName.length > 150 ||
        normalizedAddress.length < 5 ||
        normalizedAddress.length > 300))
  ) {
    return res.status(400).json({
      message: "Provide valid user details and a password of 8 to 72 UTF-8 bytes.",
    });
  }

  try {
    const existingUser = await User.exists({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      password: await bcrypt.hash(password, passwordRounds),
      avatar: avatar?.trim() ?? "",
      role,
      partnerStatus: isPartner ? "pending" : "not_applicable",
      ...(isPartner && {
        restaurantName: normalizedRestaurantName,
        address: normalizedAddress,
      }),
    });

    return sendAuthResponse(
      res,
      201,
      isPartner ? "Partner application submitted and awaiting approval." : "Account created successfully.",
      user,
    );
  } catch (error) {
    return respondWithError(res, error, "Registration");
  }
};

const loginAccount = (role) => async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase(), role }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return sendAuthResponse(res, 200, "Login successful.", user);
  } catch (error) {
    return respondWithError(res, error, "Login");
  }
};

const registerLogic = registerAccount("user");
const registerPartnerLogic = registerAccount("partner");
const loginLogic = loginAccount("user");
const loginPartnerLogic = loginAccount("partner");

export { registerLogic, registerPartnerLogic, loginLogic, loginPartnerLogic, logoutLogic };
