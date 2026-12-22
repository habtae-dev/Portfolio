import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

export const UPLOAD_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const EXT = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif',
  'application/pdf': '.pdf', 'video/mp4': '.mp4', 'video/webm': '.webm',
};

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const sub = file.mimetype === 'application/pdf' ? 'resumes' : 'images';
    const dir = path.join(UPLOAD_ROOT, sub);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(req, file, cb) {
    // extension comes from the validated MIME type, never from the client filename
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    if (EXT[file.mimetype]) return cb(null, true);
    const err = new Error('Unsupported file type (allowed: JPG, PNG, WebP, AVIF, PDF, MP4, WebM)');
    err.status = 400;
    cb(err);
  },
});

export const uploadSingle = upload.single('file');
