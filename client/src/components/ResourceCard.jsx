import { Link } from 'react-router-dom';
import { Bookmark, Calendar, Download, Eye, FileText, HardDrive } from 'lucide-react';
import {
  formatDate,
  formatFileSize,
  getDownloadUrl,
  getResourceTypeBadge,
} from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

export const ResourceCard = ({ resource }) => {
  const { bookmarkedIds, toggleBookmark } = useAuth();
  const typeBadge = getResourceTypeBadge(resource.resourceType);
  const isSaved = bookmarkedIds.has(String(resource._id));

  return (
    <article className="ev-card-hover flex flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#F0EFF9] px-2.5 py-1 text-xs font-medium text-[#6C63B5]">
              {resource.subject?.name || 'General'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${typeBadge.bg} ${typeBadge.text}`}
            >
              <FileText className="h-3 w-3" />
              {typeBadge.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleBookmark(resource)}
            title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
            aria-label={isSaved ? 'Remove bookmark' : 'Save bookmark'}
            className={`rounded-[10px] border p-1.5 transition ${
              isSaved
                ? 'border-[#6C63B5] bg-[#F0EFF9] text-[#6C63B5]'
                : 'border-[#E8EAF1] bg-white text-[#727B8C] hover:border-[#A5A0D5] hover:text-[#6C63B5]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <Link to={`/resources/${resource._id}`} className="block mt-3 group">
          <h3 className="text-base font-semibold text-[#26334A] line-clamp-2 group-hover:text-[#6C63B5] transition-colors">
            {resource.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs font-medium text-[#6C63B5]">Topic: {resource.topic}</p>

        <p className="mt-2 text-sm leading-relaxed text-[#727B8C] line-clamp-2">
          {resource.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E8EAF1]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#727B8C] mb-3.5">
          <span className="inline-flex items-center gap-1">
            <HardDrive className="h-3.5 w-3.5" />
            {formatFileSize(resource.fileSize)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(resource.createdAt)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link to={`/resources/${resource._id}`} className="ev-btn-secondary py-2 text-xs">
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>
          <a
            href={getDownloadUrl(resource._id)}
            className="ev-btn-primary py-2 text-xs"
            download
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </a>
        </div>
      </div>
    </article>
  );
};
