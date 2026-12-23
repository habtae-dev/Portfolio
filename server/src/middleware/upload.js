import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';

export const UPLOAD_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

let configured = false;
function ensureCloudinaryConfig() {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  configured = true;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    if (EXT[file.mimetype]) return cb(null, true);
    const err = new Error('Unsupported file type (allowed: JPG, PNG, WebP, AVIF, PDF, MP4, WebM)');
    err.status = 400;
    cb(err);
  },
});

export const uploadSingle = upload.single('file');

export function uploadToCloudinary(file, baseFolder = 'portfolio') {
  if (!file?.buffer) {
    return Promise.reject(new Error('Missing file buffer'));
  }
  ensureCloudinaryConfig();

  const isPdf = file.mimetype === 'application/pdf';
  const isVideo = file.mimetype.startsWith('video/');
  const subFolder = isPdf ? 'resumes' : isVideo ? 'videos' : 'images';
  const resourceType = isPdf ? 'raw' : isVideo ? 'video' : 'image';
  const publicId = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${baseFolder}/${subFolder}`,
        public_id: publicId,
        resource_type: resourceType,
      },
      (err, result) => {
        if (err) return reject(err);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );
    stream.end(file.buffer);
  });
}
