import path from 'path';
import { ApiError } from '../utils/asyncHandler.js';

export const handleUpload = (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded (field name must be "file")');
  const sub = path.basename(path.dirname(req.file.path));
  res.status(201).json({
    success: true,
    url: `/uploads/${sub}/${req.file.filename}`, // prefix with API origin on the client
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
};
