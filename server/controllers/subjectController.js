import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import { AppError, asyncHandler } from '../utils/helpers.js';

export const getSubjects = asyncHandler(async (_req, res) => {
  const [subjects, counts] = await Promise.all([
    Subject.find().sort({ name: 1 }).lean(),
    Resource.aggregate([
      { $match: { status: 'approved', isPublished: true } },
      { $group: { _id: '$subject', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const enriched = subjects.map((sub) => ({
    ...sub,
    resourceCount: countMap.get(String(sub._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    subjects: enriched,
  });
});

export const getSubjectById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = /^[a-f\d]{24}$/i.test(id) ? { _id: id } : { slug: id.toLowerCase() };
  const subject = await Subject.findOne(query).lean();

  if (!subject) {
    throw new AppError('Subject not found.', 404);
  }

  const resourceCount = await Resource.countDocuments({
    subject: subject._id,
    status: 'approved',
    isPublished: true,
  });

  res.status(200).json({
    success: true,
    subject: {
      ...subject,
      resourceCount,
    },
  });
});
