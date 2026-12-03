import fs from 'fs';
import path from 'path';
import Resource, { RESOURCE_TYPES } from '../models/Resource.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import Bookmark from '../models/Bookmark.js';
import DownloadHistory from '../models/DownloadHistory.js';
import { AppError, asyncHandler, escapeRegex, sanitizeText } from '../utils/helpers.js';
import { EXT_TO_RESOURCE_TYPE } from '../middleware/uploadMiddleware.js';
import {
  deleteMaterialFile,
  resolveLocalFilePath,
  saveMaterialFile,
} from '../services/storageService.js';

export const PUBLIC_RESOURCE_FILTER = {
  status: 'approved',
  isPublished: true,
};

const parseTags = (rawTags) => {
  if (Array.isArray(rawTags)) {
    return rawTags
      .map((t) => sanitizeText(t))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof rawTags === 'string') {
    return rawTags
      .split(',')
      .map((t) => sanitizeText(t))
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
};

const buildDateFilter = (dateRange) => {
  const now = new Date();
  if (dateRange === '7d') {
    return { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
  }
  if (dateRange === '30d') {
    return { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
  }
  if (dateRange === '90d') {
    return { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) };
  }
  return null;
};

const canAccessPrivateResource = (resource, user) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  const ownerId = resource.uploadedBy?._id || resource.uploadedBy;
  return String(ownerId) === String(user._id);
};

export const getPublicStats = asyncHandler(async (_req, res) => {
  const [totalResources, totalSubjects, totalStudents, downloadAgg] = await Promise.all([
    Resource.countDocuments(PUBLIC_RESOURCE_FILTER),
    Subject.countDocuments(),
    User.countDocuments({ role: 'student' }),
    Resource.aggregate([
      { $match: PUBLIC_RESOURCE_FILTER },
      { $group: { _id: null, totalDownloads: { $sum: '$downloadCount' } } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalResources,
      totalSubjects,
      totalStudents,
      totalDownloads: downloadAgg[0]?.totalDownloads || 0,
    },
  });
});

export const getResources = asyncHandler(async (req, res) => {
  const {
    q = '',
    subject = '',
    type = '',
    dateRange = '',
    sort = 'newest',
    page = '1',
    limit = '9',
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(30, Math.max(1, parseInt(limit, 10) || 9));

  const filter = { ...PUBLIC_RESOURCE_FILTER };

  if (subject) {
    if (/^[a-f\d]{24}$/i.test(subject)) {
      filter.subject = subject;
    } else {
      const subDoc = await Subject.findOne({ slug: subject.toLowerCase() }).select('_id').lean();
      if (!subDoc) {
        return res.status(200).json({
          success: true,
          resources: [],
          pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 0 },
        });
      }
      filter.subject = subDoc._id;
    }
  }

  if (type && RESOURCE_TYPES.includes(type)) {
    filter.resourceType = type;
  }

  const createdFilter = buildDateFilter(dateRange);
  if (createdFilter) {
    filter.createdAt = createdFilter;
  }

  const trimmedQuery = String(q).trim();
  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    const matchingSubjects = await Subject.find({ name: regex }).select('_id').lean();
    const subjectIds = matchingSubjects.map((s) => s._id);

    filter.$or = [
      { title: regex },
      { description: regex },
      { topic: regex },
      { tags: regex },
      ...(subjectIds.length > 0 ? [{ subject: { $in: subjectIds } }] : []),
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };
  else if (sort === 'popular') sortOption = { downloadCount: -1, createdAt: -1 };

  const [resources, total] = await Promise.all([
    Resource.find(filter)
      .populate('subject', 'name slug icon')
      .populate('uploadedBy', 'name role')
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Resource.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    resources,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const getFeaturedResources = asyncHandler(async (_req, res) => {
  const resources = await Resource.find(PUBLIC_RESOURCE_FILTER)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name role')
    .sort({ downloadCount: -1, createdAt: -1 })
    .limit(6)
    .lean();

  res.status(200).json({
    success: true,
    resources,
  });
});

export const getMySubmissions = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const filter = { uploadedBy: req.user._id };

  if (['pending', 'approved', 'rejected'].includes(status)) {
    filter.status = status;
  }

  const [submissions, counts] = await Promise.all([
    Resource.find(filter)
      .populate('subject', 'name slug icon')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .lean(),
    Resource.aggregate([
      { $match: { uploadedBy: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const summary = { all: 0, pending: 0, approved: 0, rejected: 0 };
  for (const row of counts) {
    if (row._id in summary) {
      summary[row._id] = row.count;
    }
    summary.all += row.count;
  }

  res.status(200).json({
    success: true,
    submissions,
    summary,
  });
});

export const getResourceById = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name role')
    .populate('reviewedBy', 'name')
    .lean();

  if (!resource) {
    throw new AppError('Learning resource not found.', 404);
  }

  const isPublic = resource.status === 'approved' && resource.isPublished;
  if (!isPublic && !canAccessPrivateResource(resource, req.user)) {
    throw new AppError('Learning resource not found.', 404);
  }

  const relatedResources = isPublic
    ? await Resource.find({
        ...PUBLIC_RESOURCE_FILTER,
        _id: { $ne: resource._id },
        subject: resource.subject._id,
      })
        .populate('subject', 'name slug icon')
        .sort({ downloadCount: -1, createdAt: -1 })
        .limit(4)
        .lean()
    : [];

  res.status(200).json({
    success: true,
    resource,
    relatedResources,
  });
});

export const downloadResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new AppError('Learning resource not found.', 404);
  }

  const isPublic = resource.status === 'approved' && resource.isPublished;
  if (!isPublic && !canAccessPrivateResource(resource, req.user)) {
    throw new AppError('You do not have permission to download this resource.', 403);
  }

  if (isPublic) {
    resource.downloadCount += 1;
    await resource.save();

    if (req.user) {
      await DownloadHistory.create({
        user: req.user._id,
        resource: resource._id,
      }).catch(() => {});
    }
  }

  if (resource.storageProvider === 'local') {
    const filePath = resolveLocalFilePath(resource.fileUrl);
    if (!filePath || !fs.existsSync(filePath)) {
      throw new AppError('The requested file is unavailable on the server.', 404);
    }
    const downloadName = resource.fileName || path.basename(filePath);
    return res.download(filePath, downloadName);
  }

  return res.redirect(resource.fileUrl);
});

export const createResource = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please upload a learning material file.', 400);
  }

  const title = sanitizeText(req.body.title || '');
  const description = sanitizeText(req.body.description || '');
  const subjectId = req.body.subject;
  const topic = sanitizeText(req.body.topic || '');
  const requestedType = sanitizeText(req.body.resourceType || '');
  const tags = parseTags(req.body.tags);

  if (!title || title.length < 3) {
    throw new AppError('Resource title must be at least 3 characters.', 400);
  }
  if (!description || description.length < 10) {
    throw new AppError('Please provide a meaningful description (at least 10 characters).', 400);
  }
  if (!topic) {
    throw new AppError('Topic is required.', 400);
  }

  const subjectDoc = await Subject.findById(subjectId);
  if (!subjectDoc) {
    throw new AppError('Selected subject does not exist.', 400);
  }

  const isAdmin = req.user.role === 'admin';

  // Prevent duplicate pending/approved submission with the exact same title + subject by the same user
  const duplicate = await Resource.findOne({
    uploadedBy: req.user._id,
    subject: subjectDoc._id,
    title: new RegExp(`^${escapeRegex(title)}$`, 'i'),
    status: { $in: ['pending', 'approved'] },
  }).lean();

  if (duplicate) {
    throw new AppError(
      'You already have a pending or approved submission with this title under the selected subject.',
      409
    );
  }

  const ext = path.extname(req.file.originalname).toLowerCase();
  const inferredType = EXT_TO_RESOURCE_TYPE[ext] || 'PDF';
  const resourceType = RESOURCE_TYPES.includes(requestedType) ? requestedType : inferredType;

  const stored = await saveMaterialFile(req.file);

  // Security: Students ALWAYS start as pending & unpublished regardless of request body
  const status = isAdmin ? 'approved' : 'pending';
  const isPublished = isAdmin;

  const resource = await Resource.create({
    title,
    description,
    subject: subjectDoc._id,
    topic,
    resourceType,
    fileUrl: stored.fileUrl,
    publicId: stored.publicId,
    storageProvider: stored.storageProvider,
    fileName: stored.fileName,
    fileSize: stored.fileSize,
    mimeType: stored.mimeType,
    tags,
    uploadedBy: req.user._id,
    status,
    isPublished,
    rejectionReason: '',
    reviewedBy: isAdmin ? req.user._id : null,
    reviewedAt: isAdmin ? new Date() : null,
  });

  const populated = await Resource.findById(resource._id)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name role')
    .lean();

  res.status(201).json({
    success: true,
    message: isAdmin
      ? 'Learning material uploaded and published successfully.'
      : 'Resource submitted successfully and is waiting for admin review.',
    resource: populated,
  });
});

export const updateResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new AppError('Learning resource not found.', 404);
  }

  const isAdmin = req.user.role === 'admin';
  const isOwner = String(resource.uploadedBy) === String(req.user._id);

  if (!isAdmin && !isOwner) {
    throw new AppError('You do not have permission to edit this resource.', 403);
  }

  if (!isAdmin && resource.status === 'approved') {
    throw new AppError('Approved resources cannot be modified by students.', 403);
  }

  const { title, description, subject, topic, resourceType, tags } = req.body;

  if (title !== undefined) {
    const cleanTitle = sanitizeText(title);
    if (cleanTitle.length < 3) {
      throw new AppError('Resource title must be at least 3 characters.', 400);
    }
    resource.title = cleanTitle;
  }

  if (description !== undefined) {
    const cleanDesc = sanitizeText(description);
    if (cleanDesc.length < 10) {
      throw new AppError('Description must be at least 10 characters.', 400);
    }
    resource.description = cleanDesc;
  }

  if (subject !== undefined) {
    const subjectDoc = await Subject.findById(subject);
    if (!subjectDoc) {
      throw new AppError('Selected subject does not exist.', 400);
    }
    resource.subject = subjectDoc._id;
  }

  if (topic !== undefined) {
    const cleanTopic = sanitizeText(topic);
    if (!cleanTopic) throw new AppError('Topic cannot be empty.', 400);
    resource.topic = cleanTopic;
  }

  if (resourceType !== undefined) {
    if (!RESOURCE_TYPES.includes(resourceType)) {
      throw new AppError('Invalid resource type.', 400);
    }
    resource.resourceType = resourceType;
  }

  if (tags !== undefined) {
    resource.tags = parseTags(tags);
  }

  if (req.file) {
    const previousSnapshot = {
      storageProvider: resource.storageProvider,
      publicId: resource.publicId,
      fileUrl: resource.fileUrl,
      resourceType: resource.resourceType,
    };
    const stored = await saveMaterialFile(req.file);
    resource.fileUrl = stored.fileUrl;
    resource.publicId = stored.publicId;
    resource.storageProvider = stored.storageProvider;
    resource.fileName = stored.fileName;
    resource.fileSize = stored.fileSize;
    resource.mimeType = stored.mimeType;
    await deleteMaterialFile(previousSnapshot);
  }

  const wasRejected = resource.status === 'rejected';

  // If a student edits a rejected submission, resubmit it back to pending and clear active rejection reason
  if (!isAdmin && wasRejected) {
    resource.status = 'pending';
    resource.isPublished = false;
    resource.rejectionReason = '';
    resource.reviewedBy = null;
    resource.reviewedAt = null;
  }

  await resource.save();

  const updated = await Resource.findById(resource._id)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name role')
    .lean();

  res.status(200).json({
    success: true,
    message:
      !isAdmin && wasRejected
        ? 'Submission updated and resubmitted for admin review.'
        : 'Resource updated successfully.',
    resource: updated,
  });
});

export const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new AppError('Learning resource not found.', 404);
  }

  const isAdmin = req.user.role === 'admin';
  const isOwner = String(resource.uploadedBy) === String(req.user._id);

  if (!isAdmin && !isOwner) {
    throw new AppError('You do not have permission to delete this resource.', 403);
  }

  if (!isAdmin && resource.status !== 'pending') {
    throw new AppError('Students can only delete pending submissions.', 403);
  }

  await deleteMaterialFile(resource);
  await Promise.all([
    Resource.deleteOne({ _id: resource._id }),
    Bookmark.deleteMany({ resource: resource._id }),
    DownloadHistory.deleteMany({ resource: resource._id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Resource deleted successfully.',
  });
});
