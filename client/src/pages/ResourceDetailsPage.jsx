import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  HardDrive,
  Tag,
  User as UserIcon,
} from 'lucide-react';
import { fetchResourceById } from '../services/resourceService';
import { extractErrorMessage } from '../services/api';
import {
  formatDate,
  formatFileSize,
  getAbsoluteFileUrl,
  getDownloadUrl,
  getResourceTypeBadge,
  getStatusBadge,
} from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { ResourceCard } from '../components/ResourceCard';

export const ResourceDetailsPage = () => {
  const { id } = useParams();
  const { bookmarkedIds, toggleBookmark, trackRecentlyViewed } = useAuth();

  const [resource, setResource] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        setVideoError(false);
        const data = await fetchResourceById(id);
        if (!active) return;
        setResource(data.resource);
        setRelated(data.relatedResources || []);
        trackRecentlyViewed(data.resource);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Resource could not be found.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, trackRecentlyViewed]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="ev-card h-96 animate-pulse p-8" />
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="ev-card p-10">
          <h1 className="text-xl font-bold text-[#26334A]">Resource Not Available</h1>
          <p className="mt-2 text-sm text-[#727B8C]">{error}</p>
          <Link to="/explore" className="ev-btn-primary mt-6">
            Back to Explore Materials
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = bookmarkedIds.has(String(resource._id));
  const typeBadge = getResourceTypeBadge(resource.resourceType);
  const statusBadge = getStatusBadge(resource.status || 'approved');
  const isApproved = (resource.status || 'approved') === 'approved' && resource.isPublished !== false;
  const fileUrl = getAbsoluteFileUrl(resource.fileUrl);
  const isPdf =
    resource.resourceType === 'PDF' ||
    resource.mimeType === 'application/pdf' ||
    resource.fileName?.toLowerCase().endsWith('.pdf');
  const isVideo = resource.resourceType === 'Video' || resource.mimeType?.startsWith('video/');

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#727B8C] hover:text-[#6C63B5] transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore Materials
      </Link>

      {!isApproved && (
        <div className={`mb-6 rounded-[14px] border p-4 ${statusBadge.bg} ${statusBadge.border}`}>
          <p className={`text-sm font-semibold ${statusBadge.text}`}>
            Submission Status: {statusBadge.label} — {statusBadge.description}
          </p>
          {resource.status === 'rejected' && resource.rejectionReason && (
            <p className="mt-1 text-sm text-rose-700">
              <strong>Admin Feedback:</strong> {resource.rejectionReason}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Content + Preview */}
        <div className="lg:col-span-8 space-y-6">
          <div className="ev-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2.5">
              {resource.subject && (
                <Link
                  to={`/explore?subject=${encodeURIComponent(resource.subject.slug)}`}
                  className="rounded-full bg-[#F0EFF9] px-3 py-1 text-xs font-semibold text-[#6C63B5] hover:bg-[#E4E1F6] transition"
                >
                  {resource.subject.name}
                </Link>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${typeBadge.bg} ${typeBadge.text}`}
              >
                {typeBadge.label}
              </span>
              <span className="rounded-full bg-[#F7F8FC] border border-[#E8EAF1] px-3 py-1 text-xs font-medium text-[#727B8C]">
                {resource.topic}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold text-[#26334A] sm:text-3xl">
              {resource.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#727B8C] sm:text-base">
              {resource.description}
            </p>

            {resource.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-[#727B8C]" />
                {resource.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-[8px] bg-[#F7F8FC] border border-[#E8EAF1] px-2.5 py-1 text-xs text-[#727B8C] hover:border-[#6C63B5] hover:text-[#6C63B5] transition"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Honest Resource Preview Panel */}
          <div className="ev-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E8EAF1] px-6 py-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#6C63B5]" />
                <h2 className="text-sm font-semibold text-[#26334A]">Material Preview</h2>
              </div>
              {isPdf && (
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6C63B5] hover:underline"
                >
                  Open PDF in new tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {isPdf ? (
              <div className="bg-[#F7F8FC]">
                <iframe
                  title={resource.title}
                  src={fileUrl}
                  className="h-[540px] w-full border-0"
                />
              </div>
            ) : isVideo && !videoError ? (
              <div className="bg-[#26334A] p-4">
                <video
                  controls
                  className="mx-auto max-h-[440px] w-full rounded-[12px]"
                  src={fileUrl}
                  onError={() => setVideoError(true)}
                >
                  Your browser does not support embedded video playback.
                </video>
              </div>
            ) : (
              <div className="p-8 text-center bg-[#F7F8FC]/60">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#EAF0FA] text-[#26334A]">
                  <FileText className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#26334A]">
                  In-browser preview is not available for {resource.resourceType} files
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#727B8C]">
                  {isVideo && videoError
                    ? 'This sample video placeholder cannot be streamed inline. Download the file directly to inspect it.'
                    : `Download "${resource.fileName}" to open it in a compatible desktop viewer or application.`}
                </p>
                <a href={getDownloadUrl(resource._id)} download className="ev-btn-primary mt-5">
                  <Download className="h-4 w-4" />
                  Download {resource.resourceType} ({formatFileSize(resource.fileSize)})
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Metadata & Actions Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="ev-card p-6 space-y-4">
            <a
              href={getDownloadUrl(resource._id)}
              download
              className="ev-btn-primary w-full py-3"
            >
              <Download className="h-4 w-4" />
              Download Resource
            </a>

            {isApproved && (
              <button
                type="button"
                onClick={() => toggleBookmark(resource)}
                className={`ev-btn-secondary w-full py-3 ${
                  isSaved ? 'border-[#6C63B5] bg-[#F0EFF9] text-[#6C63B5]' : ''
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Bookmarked' : 'Save to Bookmarks'}
              </button>
            )}

            <div className="pt-3 border-t border-[#E8EAF1] space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#727B8C]">
                  <FileText className="h-4 w-4" />
                  File Name
                </span>
                <span className="max-w-[170px] truncate font-medium text-[#26334A]" title={resource.fileName}>
                  {resource.fileName}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#727B8C]">
                  <HardDrive className="h-4 w-4" />
                  File Size
                </span>
                <span className="font-medium text-[#26334A]">
                  {formatFileSize(resource.fileSize)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#727B8C]">
                  <Calendar className="h-4 w-4" />
                  Uploaded On
                </span>
                <span className="font-medium text-[#26334A]">
                  {formatDate(resource.createdAt)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#727B8C]">
                  <UserIcon className="h-4 w-4" />
                  Uploaded By
                </span>
                <span className="font-medium text-[#26334A]">
                  {resource.uploadedBy?.name || 'EduVault Admin'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#727B8C]">
                  <Download className="h-4 w-4" />
                  Total Downloads
                </span>
                <span className="font-semibold text-[#6C63B5]">
                  {resource.downloadCount ?? 0}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Resources */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-[#26334A] mb-5">
            Related in {resource.subject?.name}
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ResourceCard key={item._id} resource={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
