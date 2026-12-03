import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { getCloudinaryClient, isCloudinaryConfigured } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');

const sanitizeBaseName = (originalName) => {
  const ext = path.extname(originalName).toLowerCase();
  const base =
    path
      .basename(originalName, ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'material';
  const suffix = crypto.randomBytes(4).toString('hex');
  return { base: `${Date.now()}-${suffix}-${base}`, ext };
};

export const saveMaterialFile = async (file) => {
  const { base, ext } = sanitizeBaseName(file.originalname);

  if (isCloudinaryConfigured()) {
    const cloudinary = getCloudinaryClient();
    const isVideo = ext === '.mp4';
    const publicId = isVideo ? base : `${base}${ext}`;

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'eduvault/materials',
          resource_type: isVideo ? 'video' : 'raw',
          public_id: publicId,
          overwrite: false,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(file.buffer);
    });

    return {
      fileUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      storageProvider: 'cloudinary',
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
    };
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const storedName = `${base}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, storedName);
  await fs.writeFile(fullPath, file.buffer);

  return {
    fileUrl: `/uploads/${storedName}`,
    publicId: storedName,
    storageProvider: 'local',
    fileName: file.originalname,
    fileSize: file.size,
    mimeType: file.mimetype,
  };
};

export const deleteMaterialFile = async (resource) => {
  if (!resource) return;

  if (resource.storageProvider === 'cloudinary' && resource.publicId && isCloudinaryConfigured()) {
    try {
      const cloudinary = getCloudinaryClient();
      const resourceType = resource.resourceType === 'Video' ? 'video' : 'raw';
      await cloudinary.uploader.destroy(resource.publicId, { resource_type: resourceType });
    } catch (err) {
      console.warn('Failed to delete Cloudinary asset:', err.message);
    }
    return;
  }

  if (resource.storageProvider === 'local' && resource.fileUrl?.startsWith('/uploads/')) {
    const relPath = resource.fileUrl.replace(/^\/uploads\//, '');
    if (relPath.startsWith('samples/')) return;
    const targetPath = path.join(UPLOADS_DIR, relPath);
    try {
      await fs.unlink(targetPath);
    } catch {
      // File may already be missing; ignore
    }
  }
};

export const resolveLocalFilePath = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return null;
  const rel = fileUrl.replace(/^\/uploads\//, '');
  const resolved = path.resolve(UPLOADS_DIR, rel);
  if (!resolved.startsWith(UPLOADS_DIR)) return null;
  return resolved;
};
