import mongoose from 'mongoose';

export const RESOURCE_TYPES = [
  'PDF',
  'PPT',
  'DOC',
  'XLS',
  'TXT',
  'ZIP',
  'Video',
  'Notes',
  'Presentation',
  'Assignment',
  'E-book',
  'Reference Material',
];

export const SUBMISSION_STATUSES = ['pending', 'approved', 'rejected'];

const rejectionHistorySchema = new mongoose.Schema(
  {
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required'],
      index: true,
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: [100, 'Topic cannot exceed 100 characters'],
    },
    resourceType: {
      type: String,
      enum: RESOURCE_TYPES,
      required: [true, 'Resource type is required'],
      index: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      default: '',
      trim: true,
    },
    storageProvider: {
      type: String,
      enum: ['local', 'cloudinary', 'external'],
      default: 'local',
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
    },
    fileSize: {
      type: Number,
      default: 0,
      min: 0,
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: SUBMISSION_STATUSES,
      default: 'pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
    },
    rejectionHistory: {
      type: [rejectionHistorySchema],
      default: [],
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

resourceSchema.index({
  title: 'text',
  description: 'text',
  topic: 'text',
  tags: 'text',
});
resourceSchema.index({ status: 1, isPublished: 1, subject: 1, resourceType: 1, createdAt: -1 });
resourceSchema.index({ status: 1, isPublished: 1, downloadCount: -1 });
resourceSchema.index({ uploadedBy: 1, status: 1, createdAt: -1 });

const Resource = mongoose.model('Resource', resourceSchema);

export default Resource;
