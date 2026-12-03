import path from 'path';
import multer from 'multer';
import { AppError } from '../utils/helpers.js';

export const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.ppt',
  '.pptx',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.txt',
  '.zip',
  '.mp4',
]);

export const EXT_TO_RESOURCE_TYPE = {
  '.pdf': 'PDF',
  '.ppt': 'PPT',
  '.pptx': 'PPT',
  '.doc': 'DOC',
  '.docx': 'DOC',
  '.xls': 'XLS',
  '.xlsx': 'XLS',
  '.txt': 'TXT',
  '.zip': 'ZIP',
  '.mp4': 'Video',
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      new AppError(
        `Unsupported file format (${ext || 'unknown'}). Allowed formats: PDF, PPT/PPTX, DOC/DOCX, XLS/XLSX, TXT, ZIP, MP4.`,
        400
      )
    );
  }
  cb(null, true);
};

export const uploadSingleMaterial = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
}).single('file');
