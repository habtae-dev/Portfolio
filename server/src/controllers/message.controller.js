import Message from '../models/Message.js';
import { asyncHandler, ApiError } from '../utils/asyncHandler.js';

export const listMessages = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const filter = {};
  if (req.query.read === 'true') filter.read = true;
  if (req.query.read === 'false') filter.read = false;
  const [data, total, unread] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Message.countDocuments(filter),
    Message.countDocuments({ read: false }),
  ]);
  res.json({ success: true, page, limit, total, unread, pages: Math.ceil(total / limit), data });
});

export const setRead = asyncHandler(async (req, res) => {
  const msg = await Message.findById(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found');
  msg.read = typeof req.body?.read === 'boolean' ? req.body.read : !msg.read;
  await msg.save();
  res.json({ success: true, data: msg });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const r = await Message.updateMany({ read: false }, { $set: { read: true } });
  res.json({ success: true, modified: r.modifiedCount });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const msg = await Message.findByIdAndDelete(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found');
  res.json({ success: true, message: 'Message deleted' });
});
