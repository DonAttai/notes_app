import User from "../models/userModel.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "../validators/authValidator.js";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXPIRES_IN = process.env.ACCESS_EXPIRES_IN;
const REFRESH_EXPIRES_IN = process.env.REFRESH_EXPIRES_IN;

function signAccessToken(userId) {
  return jwt.sign({ userId }, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });
}

function signRefreshToken(userId) {
  return jwt.sign({ userId }, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
  });
}

export async function register(req, res, next) {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const existing = await User.findOne({ email: value.email });
    if (existing)
      return res.status(409).json({ error: "Email already in use" });

    const passwordHash = await argon2.hash(value.password);
    const user = await User.create({
      name: value.name,
      email: value.email,
      passwordHash,
    });

    // issue tokens
    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);
    user.refreshTokenHash = await argon2.hash(refreshToken);
    await user.save();

    return res
      .status(201)
      .json({ accessToken, refreshToken, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const user = await User.findOne({ email: value.email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await argon2.verify(user.passwordHash, value.password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);
    user.refreshTokenHash = await argon2.hash(refreshToken);
    await user.save();

    return res.json({ accessToken, refreshToken, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function getUser(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    return res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function refreshToken(req, res, next) {
  try {
    const { error, value } = refreshSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    // verify presented refresh token and compare to stored hash
    let payload;
    try {
      payload = jwt.verify(value.refreshToken, REFRESH_SECRET);
    } catch (e) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    const user = await User.findById(payload.userId);
    if (!user || !user.refreshTokenHash)
      return res.status(401).json({ error: "Invalid refresh token" });

    const ok = await argon2
      .verify(user.refreshTokenHash, value.refreshToken)
      .catch(() => false);
    if (!ok) return res.status(401).json({ error: "Invalid refresh token" });

    const accessToken = signAccessToken(user.id);
    const newRefreshToken = signRefreshToken(user.id);
    user.refreshTokenHash = await argon2.hash(newRefreshToken);
    await user.save();

    return res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const { error, value } = refreshSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    let payload;
    try {
      payload = jwt.verify(value.refreshToken, REFRESH_SECRET);
    } catch (e) {
      return res.status(200).json({ ok: true });
    }

    const user = await User.findById(payload.userId);
    if (user) {
      user.refreshTokenHash = null;
      await user.save();
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    next(err);
  }
}
