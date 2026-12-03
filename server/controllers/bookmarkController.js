import Bookmark from '../models/Bookmark.js';
import Resource from '../models/Resource.js';
import { AppError, asyncHandler } from '../utils/helpers.js';

export const getBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({
      path: 'resource',
      match: { status: 'approved', isPublished: true },
      populate: [
        { path: 'subject', select: 'name slug icon' },
        { path: 'uploadedBy', select: 'name role' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  const validBookmarks = bookmarks.filter((b) => b.resource !== null);

  res.status(200).json({
    success: true,
    bookmarks: validBookmarks,
  });
});

export const addBookmark = asyncHandler(async (req, res) => {
  const { resourceId } = req.params;
  const resource = await Resource.findOne({
    _id: resourceId,
    status: 'approved',
    isPublished: true,
  });
  if (!resource) {
    throw new AppError('Learning resource not found.', 404);
  }

  const existing = await Bookmark.findOne({ user: req.user._id, resource: resourceId });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'Resource is already bookmarked.',
      bookmark: existing,
    });
  }

  const bookmark = await Bookmark.create({
    user: req.user._id,
    resource: resourceId,
  });

  res.status(201).json({
    success: true,
    message: 'Resource saved to your bookmarks.',
    bookmark,
  });
});

export const removeBookmark = asyncHandler(async (req, res) => {
  const { resourceId } = req.params;
  await Bookmark.findOneAndDelete({ user: req.user._id, resource: resourceId });

  res.status(200).json({
    success: true,
    message: 'Bookmark removed.',
  });
});
