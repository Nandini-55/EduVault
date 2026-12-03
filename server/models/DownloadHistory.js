import mongoose from 'mongoose';

const downloadHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  resource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resource',
    required: true,
  },
  downloadedAt: {
    type: Date,
    default: Date.now,
  },
});

downloadHistorySchema.index({ user: 1, downloadedAt: -1 });

const DownloadHistory = mongoose.model('DownloadHistory', downloadHistorySchema);

export default DownloadHistory;
