import mongoose from 'mongoose';

export const validateObjectId = (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ success: false, message: 'Invalid id' });
