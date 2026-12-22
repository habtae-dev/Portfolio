import Profile, { PROFILE_LOCALIZED } from '../models/Profile.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeLocalized } from '../utils/i18n.js';

export const getProfileAdmin = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Profile.getSingleton() });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  ['_id', '__v', 'key', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
  sanitizeLocalized(body, PROFILE_LOCALIZED);
  const doc = await Profile.getSingleton();
  doc.set(body);
  await doc.save();
  res.json({ success: true, data: doc });
});
