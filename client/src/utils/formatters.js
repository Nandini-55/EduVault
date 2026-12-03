export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const SERVER_ORIGIN = API_BASE_URL.startsWith('http')
  ? API_BASE_URL.replace(/\/api\/?$/, '')
  : '';

export const RESOURCE_TYPES = [
  'PDF',
  'Notes',
  'Presentation',
  'PPT',
  'Assignment',
  'E-book',
  'Reference Material',
  'DOC',
  'XLS',
  'TXT',
  'ZIP',
  'Video',
];

export const getAbsoluteFileUrl = (fileUrl) => {
  if (!fileUrl) return '';
  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
    return fileUrl;
  }
  if (import.meta.env.DEV && fileUrl.startsWith('/uploads/')) {
    return fileUrl;
  }
  return `${SERVER_ORIGIN}${fileUrl}`;
};

export const getDownloadUrl = (resourceId) => `${API_BASE_URL}/resources/${resourceId}/download`;

export const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return 'N/A';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let size = bytes;
  while (size >= 1024 && idx < units.length - 1) {
    size /= 1024;
    idx += 1;
  }
  return `${size.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  return new Date(dateValue).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const RESOURCE_TYPE_STYLES = {
  PDF: { bg: 'bg-[#EAF0FA]', text: 'text-[#26334A]', label: 'PDF' },
  PPT: { bg: 'bg-[#FFF1D9]', text: 'text-[#7C5315]', label: 'PPT' },
  Presentation: { bg: 'bg-[#FFF1D9]', text: 'text-[#7C5315]', label: 'Presentation' },
  DOC: { bg: 'bg-[#EAF0FA]', text: 'text-[#2E4F8F]', label: 'DOC' },
  XLS: { bg: 'bg-[#E5F0E9]', text: 'text-[#245C3B]', label: 'XLS' },
  TXT: { bg: 'bg-[#F0EFF9]', text: 'text-[#574FA0]', label: 'TXT' },
  ZIP: { bg: 'bg-[#FFF1D9]', text: 'text-[#6B4E16]', label: 'ZIP' },
  Video: { bg: 'bg-[#F0EFF9]', text: 'text-[#6C63B5]', label: 'Video' },
  Notes: { bg: 'bg-[#E5F0E9]', text: 'text-[#245C3B]', label: 'Notes' },
  Assignment: { bg: 'bg-[#EAF0FA]', text: 'text-[#26334A]', label: 'Assignment' },
  'E-book': { bg: 'bg-[#F0EFF9]', text: 'text-[#6C63B5]', label: 'E-book' },
  'Reference Material': { bg: 'bg-[#FFF1D9]', text: 'text-[#7C5315]', label: 'Reference' },
};

export const getResourceTypeBadge = (type) =>
  RESOURCE_TYPE_STYLES[type] || { bg: 'bg-[#F7F8FC]', text: 'text-[#26334A]', label: type || 'File' };

export const SUBMISSION_STATUS_META = {
  pending: {
    label: 'Pending',
    description: 'Waiting for admin review',
    bg: 'bg-[#FFF1D9]',
    text: 'text-[#7C5315]',
    border: 'border-[#F5E1BC]',
  },
  approved: {
    label: 'Approved',
    description: 'Accepted and published in the repository',
    bg: 'bg-[#E5F0E9]',
    text: 'text-[#255E3D]',
    border: 'border-[#CDE3D5]',
  },
  rejected: {
    label: 'Rejected',
    description: 'Not accepted by the administrator',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
};

export const getStatusBadge = (status) =>
  SUBMISSION_STATUS_META[status] || SUBMISSION_STATUS_META.pending;
