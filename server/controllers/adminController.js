import Resource, { RESOURCE_TYPES, SUBMISSION_STATUSES } from '../models/Resource.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import { AppError, asyncHandler, escapeRegex, sanitizeText } from '../utils/helpers.js';

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalResources,
    totalStudents,
    totalSubjects,
    downloadAgg,
    statusAgg,
    recentUploads,
  ] = await Promise.all([
    Resource.countDocuments({ status: 'approved', isPublished: true }),
    User.countDocuments({ role: 'student' }),
    Subject.countDocuments(),
    Resource.aggregate([
      { $match: { status: 'approved', isPublished: true } },
      { $group: { _id: null, totalDownloads: { $sum: '$downloadCount' } } },
    ]),
    Resource.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Resource.find()
      .populate('subject', 'name slug')
      .populate('uploadedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const submissionCounts = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const row of statusAgg) {
    if (row._id in submissionCounts) {
      submissionCounts[row._id] = row.count;
    }
    submissionCounts.total += row.count;
  }

  res.status(200).json({
    success: true,
    stats: {
      totalResources,
      totalStudents,
      totalSubjects,
      totalDownloads: downloadAgg[0]?.totalDownloads || 0,
      pendingSubmissions: submissionCounts.pending,
      approvedSubmissions: submissionCounts.approved,
      rejectedSubmissions: submissionCounts.rejected,
      totalSubmissions: submissionCounts.total,
    },
    recentUploads,
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { q = '' } = req.query;
  const filter = {};
  if (q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    users,
  });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  if (String(user._id) === String(req.user._id)) {
    throw new AppError('You cannot disable your own admin account.', 400);
  }
  if (user.role === 'admin') {
    throw new AppError('Admin accounts cannot be disabled from this panel.', 400);
  }

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `Student account ${user.isActive ? 'activated' : 'suspended'}.`,
    user,
  });
});

export const getAdminResources = asyncHandler(async (req, res) => {
  const { q = '', subject = '', type = '', status = '' } = req.query;
  const filter = {};

  if (subject) {
    filter.subject = subject;
  }
  if (type && RESOURCE_TYPES.includes(type)) {
    filter.resourceType = type;
  }
  if (status && SUBMISSION_STATUSES.includes(status)) {
    filter.status = status;
  }
  if (q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ title: regex }, { topic: regex }, { description: regex }, { tags: regex }];
  }

  const resources = await Resource.find(filter)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name email role')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    resources,
  });
});

export const getAdminSubmissions = asyncHandler(async (req, res) => {
  const { status = 'all', q = '', subject = '', type = '' } = req.query;

  const studentIds = await User.find({ role: 'student' }).distinct('_id');
  const filter = { uploadedBy: { $in: studentIds } };

  if (status && status !== 'all' && SUBMISSION_STATUSES.includes(status)) {
    filter.status = status;
  }
  if (subject) {
    filter.subject = subject;
  }
  if (type && RESOURCE_TYPES.includes(type)) {
    filter.resourceType = type;
  }

  const trimmedQuery = String(q).trim();
  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    const matchingStudents = await User.find({
      role: 'student',
      $or: [{ name: regex }, { email: regex }],
    }).distinct('_id');

    filter.$or = [
      { title: regex },
      { topic: regex },
      { description: regex },
      { tags: regex },
      ...(matchingStudents.length > 0 ? [{ uploadedBy: { $in: matchingStudents } }] : []),
    ];
  }

  const [submissions, summaryAgg] = await Promise.all([
    Resource.find(filter)
      .populate('subject', 'name slug icon')
      .populate('uploadedBy', 'name email role')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean(),
    Resource.aggregate([
      { $match: { uploadedBy: { $in: studentIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const summary = { all: 0, pending: 0, approved: 0, rejected: 0 };
  for (const row of summaryAgg) {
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

export const approveSubmission = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new AppError('Submission not found.', 404);
  }

  resource.status = 'approved';
  resource.isPublished = true;
  resource.rejectionReason = '';
  resource.reviewedBy = req.user._id;
  resource.reviewedAt = new Date();
  await resource.save();

  const populated = await Resource.findById(resource._id)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name email role')
    .populate('reviewedBy', 'name email')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Submission approved and published to the repository.',
    resource: populated,
  });
});

export const rejectSubmission = asyncHandler(async (req, res) => {
  const reason = sanitizeText(req.body.rejectionReason || '');
  if (!reason || reason.length < 5) {
    throw new AppError('Please provide a clear rejection reason (at least 5 characters).', 400);
  }

  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new AppError('Submission not found.', 404);
  }

  const now = new Date();
  resource.status = 'rejected';
  resource.isPublished = false;
  resource.rejectionReason = reason;
  resource.reviewedBy = req.user._id;
  resource.reviewedAt = now;
  resource.rejectionHistory.push({
    reason,
    reviewedBy: req.user._id,
    reviewedAt: now,
  });
  await resource.save();

  const populated = await Resource.findById(resource._id)
    .populate('subject', 'name slug icon')
    .populate('uploadedBy', 'name email role')
    .populate('reviewedBy', 'name email')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Submission rejected with feedback for the student.',
    resource: populated,
  });
});

const toSlug = (name) =>
  String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const createSubject = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body.name || '');
  const description = sanitizeText(req.body.description || '');
  const icon = sanitizeText(req.body.icon || 'BookOpen');

  if (name.length < 2) {
    throw new AppError('Subject name must be at least 2 characters.', 400);
  }
  if (description.length < 10) {
    throw new AppError('Subject description must be at least 10 characters.', 400);
  }

  const slug = toSlug(name);
  const existing = await Subject.findOne({ $or: [{ name: new RegExp(`^${escapeRegex(name)}$`, 'i') }, { slug }] });
  if (existing) {
    throw new AppError('A subject with this name already exists.', 409);
  }

  const subject = await Subject.create({ name, slug, description, icon });
  res.status(201).json({
    success: true,
    message: 'Subject created successfully.',
    subject,
  });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    throw new AppError('Subject not found.', 404);
  }

  if (req.body.name !== undefined) {
    const cleanName = sanitizeText(req.body.name);
    if (cleanName.length < 2) throw new AppError('Subject name must be at least 2 characters.', 400);
    subject.name = cleanName;
    subject.slug = toSlug(cleanName);
  }
  if (req.body.description !== undefined) {
    const cleanDesc = sanitizeText(req.body.description);
    if (cleanDesc.length < 10) throw new AppError('Subject description must be at least 10 characters.', 400);
    subject.description = cleanDesc;
  }
  if (req.body.icon !== undefined) {
    subject.icon = sanitizeText(req.body.icon) || 'BookOpen';
  }

  await subject.save();
  res.status(200).json({
    success: true,
    message: 'Subject updated successfully.',
    subject,
  });
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    throw new AppError('Subject not found.', 404);
  }

  const linkedResources = await Resource.countDocuments({ subject: subject._id });
  if (linkedResources > 0) {
    throw new AppError(
      `Cannot delete "${subject.name}" because ${linkedResources} resource(s) are assigned to it.`,
      400
    );
  }

  await Subject.deleteOne({ _id: subject._id });
  res.status(200).json({
    success: true,
    message: 'Subject deleted successfully.',
  });
});
