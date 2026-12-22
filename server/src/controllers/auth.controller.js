import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/asyncHandler.js';

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new ApiError(401, 'Invalid credentials');
  user.lastLoginAt = new Date();
  await user.save();
  res.json({ success: true, token: signToken(user._id), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => res.json({ success: true, user: publicUser(req.user) }));

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof newPassword !== 'string' || newPassword.length < 8) throw new ApiError(400, 'New password must be at least 8 characters');
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword || ''))) throw new ApiError(401, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});
