import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { AppError, asyncHandler, sanitizeText } from '../utils/helpers.js';
import {
  clearAuthCookie,
  generateTokenAndSetCookie,
} from '../middleware/authMiddleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body.name || '');
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || name.length < 2) {
    throw new AppError('Please enter your full name (at least 2 characters).', 400);
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError('Please enter a valid email address.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password is too weak. Use at least 6 characters.', 400);
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new AppError('Password must include at least one letter and one number.', 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Public registration can NEVER assign admin role
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: 'student',
  });

  const token = generateTokenAndSetCookie(res, user._id);

  res.status(201).json({
    success: true,
    message: 'Registration successful! Welcome to EduVault.',
    token,
    user: formatUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!EMAIL_REGEX.test(email)) {
    throw new AppError('Please enter a valid email address.', 400);
  }
  if (!password) {
    throw new AppError('Password is required.', 400);
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account is currently disabled. Contact an administrator.', 403);
  }

  const token = generateTokenAndSetCookie(res, user._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: formatUser(user),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
});
