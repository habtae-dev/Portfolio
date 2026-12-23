import { ApiError } from '../utils/asyncHandler.js';
import { uploadToCloudinary } from '../middleware/upload.js';

export const handleUpload = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded (field name must be "file")');

  const uploaded = await uploadToCloudinary(req.file, 'portfolio');
  const filename = uploaded.publicId.split('/').pop();

  res.status(201).json({
    success: true,
    url: uploaded.url,
    publicId: uploaded.publicId,
    filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
};
