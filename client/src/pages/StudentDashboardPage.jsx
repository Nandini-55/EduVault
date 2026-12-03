import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  Clock,
  Compass,
  Download,
  Edit3,
  ExternalLink,
  FileCheck2,
  FolderOpen,
  LayoutDashboard,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  deleteResourceSubmission,
  fetchMySubmissions,
  fetchResources,
} from '../services/resourceService';
import { fetchSubjects } from '../services/subjectService';
import { extractErrorMessage } from '../services/api';
import {
  formatDate,
  formatFileSize,
  getDownloadUrl,
  getResourceTypeBadge,
  getStatusBadge,
} from '../utils/formatters';
import { getSubjectIconComponent, getSubjectPalette } from '../utils/subjectIcons';
import { UploadResourceForm } from '../components/UploadResourceForm';

const VALID_TABS = new Set(['overview', 'upload', 'submissions', 'bookmarks', 'recent', 'profile']);

export const StudentDashboardPage = () => {
  const { user, bookmarks, recentlyViewed, toggleBookmark, showToast } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramTab = searchParams.get('tab');
  const activeTab = VALID_TABS.has(paramTab) ? paramTab : 'overview';

  const setActiveTab = (tabId) => {
    const next = new URLSearchParams(searchParams);
    if (tabId === 'overview') next.delete('tab');
    else next.set('tab', tabId);
    setSearchParams(next);
  };

  const [recentAdded, setRecentAdded] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [submissionSummary, setSubmissionSummary] = useState({
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [submissionFilter, setSubmissionFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  const [editingSubmission, setEditingSubmission] = useState(null);
  const [deletingSubmission, setDeletingSubmission] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const loadSubmissions = useCallback(async (status = 'all') => {
    try {
      setSubmissionsLoading(true);
      const data = await fetchMySubmissions(status);
      setSubmissions(data.submissions || []);
      setSubmissionSummary(data.summary || { all: 0, pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load your submissions.'), 'error');
    } finally {
      setSubmissionsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [resData, subData, mySubData] = await Promise.all([
          fetchResources({ sort: 'newest', limit: 4 }),
          fetchSubjects(),
          fetchMySubmissions('all'),
        ]);
        if (!active) return;
        setRecentAdded(resData.resources || []);
        setSubjects(subData || []);
        setSubmissions(mySubData.submissions || []);
        setSubmissionSummary(
          mySubData.summary || { all: 0, pending: 0, approved: 0, rejected: 0 }
        );
      } catch {
        // Handled cleanly with empty states
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'submissions') {
      loadSubmissions(submissionFilter);
    }
  }, [activeTab, submissionFilter, loadSubmissions]);

  const handleUploadSuccess = async (res) => {
    showToast(res.message || 'Resource submitted for admin review!');
    await loadSubmissions(submissionFilter);
    setActiveTab('submissions');
  };

  const handleEditSuccess = async (res) => {
    showToast(res.message || 'Submission updated!');
    setEditingSubmission(null);
    await loadSubmissions(submissionFilter);
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubmission) return;
    try {
      setDeletingBusy(true);
      await deleteResourceSubmission(deletingSubmission._id);
      showToast('Pending submission deleted.', 'info');
      setDeletingSubmission(null);
      await loadSubmissions(submissionFilter);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setDeletingBusy(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Resource', icon: UploadCloud },
    { id: 'submissions', label: `My Submissions (${submissionSummary.all})`, icon: FileCheck2 },
    { id: 'bookmarks', label: `Saved (${bookmarks.length})`, icon: Bookmark },
    { id: 'recent', label: 'Recently Viewed', icon: Clock },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Responsive Sidebar */}
        <aside className="lg:col-span-3">
          <div className="ev-card p-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E8EAF1]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F0EFF9] text-base font-bold text-[#6C63B5]">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#26334A]">{user?.name}</p>
                <p className="truncate text-xs text-[#727B8C]">{user?.email}</p>
              </div>
            </div>

            <nav className="mt-3 flex gap-1.5 overflow-x-auto lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-[12px] px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-[#6C63B5] text-white'
                        : 'text-[#727B8C] hover:bg-[#F7F8FC] hover:text-[#26334A]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
              <Link
                to="/explore"
                className="flex shrink-0 items-center gap-2.5 rounded-[12px] px-3.5 py-2.5 text-sm font-medium text-[#6C63B5] hover:bg-[#F0EFF9] transition"
              >
                <Compass className="h-4 w-4" />
                Explore Library
              </Link>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* Welcome Banner */}
          <div className="ev-card p-6 bg-gradient-to-r from-white to-[#F0EFF9]/60">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EFF9] px-2.5 py-1 text-xs font-semibold text-[#6C63B5]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Student Workspace
                </span>
                <h1 className="mt-2.5 text-2xl font-bold text-[#26334A]">
                  Welcome back, {user?.name?.split(' ')[0]}!
                </h1>
                <p className="mt-1 text-sm text-[#727B8C]">
                  Contribute study materials, track admin review statuses, and manage your saved resources.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="ev-btn-primary"
                >
                  <UploadCloud className="h-4 w-4" />
                  Upload Resource
                </button>
                <Link to="/explore" className="ev-btn-secondary">
                  Explore Library
                </Link>
              </div>
            </div>
          </div>

          {activeTab === 'overview' && (
            <>
              {/* Bento Summary Cards */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="ev-card p-5">
                  <p className="text-xs font-medium text-[#727B8C]">My Submissions</p>
                  <p className="mt-1.5 text-2xl font-bold text-[#26334A]">{submissionSummary.all}</p>
                </div>
                <div className="ev-card p-5">
                  <p className="text-xs font-medium text-[#727B8C]">Pending Review</p>
                  <p className="mt-1.5 text-2xl font-bold text-[#7C5315]">
                    {submissionSummary.pending}
                  </p>
                </div>
                <div className="ev-card p-5">
                  <p className="text-xs font-medium text-[#727B8C]">Saved Bookmarks</p>
                  <p className="mt-1.5 text-2xl font-bold text-[#26334A]">{bookmarks.length}</p>
                </div>
                <div className="ev-card p-5">
                  <p className="text-xs font-medium text-[#727B8C]">Recently Viewed</p>
                  <p className="mt-1.5 text-2xl font-bold text-[#26334A]">{recentlyViewed.length}</p>
                </div>
              </div>

              {/* Quick My Submissions Snapshot */}
              {submissionSummary.all > 0 && (
                <section className="ev-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-[#26334A]">Recent Submissions</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('submissions')}
                      className="text-xs font-semibold text-[#6C63B5] hover:underline"
                    >
                      View all submissions
                    </button>
                  </div>
                  <div className="divide-y divide-[#E8EAF1]">
                    {submissions.slice(0, 3).map((sub) => {
                      const statusMeta = getStatusBadge(sub.status);
                      return (
                        <div
                          key={sub._id}
                          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <Link
                              to={`/resources/${sub._id}`}
                              className="text-sm font-semibold text-[#26334A] hover:text-[#6C63B5]"
                            >
                              {sub.title}
                            </Link>
                            <p className="text-xs text-[#727B8C]">
                              {sub.subject?.name} • {sub.resourceType} • Submitted{' '}
                              {formatDate(sub.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`self-start sm:self-auto rounded-full px-2.5 py-1 text-xs font-semibold ${statusMeta.bg} ${statusMeta.text}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Saved Bookmarks Preview */}
              <section className="ev-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#26334A]">Saved Bookmarks</h2>
                  {bookmarks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookmarks')}
                      className="text-xs font-semibold text-[#6C63B5] hover:underline"
                    >
                      Manage all
                    </button>
                  )}
                </div>

                {bookmarks.length === 0 ? (
                  <div className="rounded-[14px] border border-dashed border-[#E8EAF1] bg-[#F7F8FC] p-6 text-center">
                    <Bookmark className="mx-auto h-7 w-7 text-[#A5A0D5]" />
                    <p className="mt-2 text-sm font-medium text-[#26334A]">No saved materials yet</p>
                    <p className="mt-1 text-xs text-[#727B8C]">
                      Click the bookmark icon on any resource to save it here for quick revision.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {bookmarks.slice(0, 4).map(({ _id, resource }) => {
                      const badge = getResourceTypeBadge(resource.resourceType);
                      return (
                        <div
                          key={_id}
                          className="flex items-start justify-between gap-3 rounded-[14px] border border-[#E8EAF1] p-4 hover:border-[#A5A0D5] transition"
                        >
                          <div className="min-w-0">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.bg} ${badge.text}`}
                            >
                              {badge.label}
                            </span>
                            <Link
                              to={`/resources/${resource._id}`}
                              className="mt-1.5 block truncate text-sm font-semibold text-[#26334A] hover:text-[#6C63B5]"
                            >
                              {resource.title}
                            </Link>
                            <p className="text-xs text-[#727B8C] truncate">
                              {resource.subject?.name} • {resource.topic}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(resource)}
                            className="shrink-0 rounded-[8px] p-1.5 text-[#727B8C] hover:bg-rose-50 hover:text-rose-600"
                            title="Remove bookmark"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Quick Subject Navigation */}
              <section className="ev-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#26334A]">Quick Subject Navigation</h2>
                  <Link to="/subjects" className="text-xs font-semibold text-[#6C63B5] hover:underline">
                    All subjects
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {subjects.slice(0, 5).map((sub, idx) => {
                    const Icon = getSubjectIconComponent(sub.icon);
                    const palette = getSubjectPalette(idx);
                    return (
                      <Link
                        key={sub._id}
                        to={`/explore?subject=${encodeURIComponent(sub.slug)}`}
                        className="flex flex-col items-center rounded-[14px] border border-[#E8EAF1] p-3.5 text-center hover:border-[#6C63B5] hover:bg-[#F7F8FC] transition"
                      >
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${palette.bg} ${palette.text}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="mt-2 text-xs font-semibold text-[#26334A] line-clamp-2">
                          {sub.name}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>

              {/* Recently Added Resources */}
              <section className="ev-card p-6">
                <h2 className="text-lg font-bold text-[#26334A] mb-4">Recently Added Materials</h2>
                {loading ? (
                  <div className="h-32 animate-pulse rounded-[14px] bg-[#F7F8FC]" />
                ) : (
                  <div className="divide-y divide-[#E8EAF1]">
                    {recentAdded.map((item) => (
                      <div
                        key={item._id}
                        className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <Link
                            to={`/resources/${item._id}`}
                            className="text-sm font-semibold text-[#26334A] hover:text-[#6C63B5]"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-[#727B8C]">
                            {item.subject?.name} • {item.resourceType} • {formatDate(item.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/resources/${item._id}`}
                            className="ev-btn-secondary py-1.5 px-3 text-xs"
                          >
                            Open
                          </Link>
                          <a
                            href={getDownloadUrl(item._id)}
                            download
                            className="ev-btn-primary py-1.5 px-3 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'upload' && (
            <section className="ev-card p-6 sm:p-7">
              <div className="mb-5">
                <h2 className="text-xl font-bold text-[#26334A]">Upload Educational Material</h2>
                <p className="mt-1 text-sm text-[#727B8C]">
                  Share notes, slides, assignments, e-books, or study references. All student
                  submissions are reviewed by an administrator before appearing in the public library.
                </p>
              </div>

              <div className="mb-5 rounded-[12px] border border-[#DCD8F3] bg-[#F0EFF9]/60 px-4 py-3 text-xs text-[#574FA0]">
                Initial submission status will automatically be set to <strong>Pending</strong>{' '}
                until an administrator approves it.
              </div>

              <UploadResourceForm
                subjects={subjects}
                submitLabel="Submit for Review"
                onSuccess={handleUploadSuccess}
                onCancel={() => setActiveTab('submissions')}
              />
            </section>
          )}

          {activeTab === 'submissions' && (
            <section className="ev-card p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-[#26334A]">My Submissions</h2>
                  <p className="text-xs text-[#727B8C]">
                    Track review status, edit pending materials, or revise and resubmit rejected uploads.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="ev-btn-primary py-2 text-xs self-start sm:self-auto"
                >
                  <UploadCloud className="h-4 w-4" />
                  New Submission
                </button>
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap gap-2 mb-5">
                {[
                  { key: 'all', label: `All (${submissionSummary.all})` },
                  { key: 'pending', label: `Pending (${submissionSummary.pending})` },
                  { key: 'approved', label: `Approved (${submissionSummary.approved})` },
                  { key: 'rejected', label: `Rejected (${submissionSummary.rejected})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSubmissionFilter(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      submissionFilter === tab.key
                        ? 'bg-[#6C63B5] text-white'
                        : 'bg-[#F7F8FC] border border-[#E8EAF1] text-[#727B8C] hover:border-[#A5A0D5]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {submissionsLoading ? (
                <div className="h-40 animate-pulse rounded-[14px] bg-[#F7F8FC]" />
              ) : submissions.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[#E8EAF1] bg-[#F7F8FC] p-10 text-center">
                  <FileCheck2 className="mx-auto h-8 w-8 text-[#A5A0D5]" />
                  <p className="mt-2.5 text-sm font-semibold text-[#26334A]">
                    No submissions in this category
                  </p>
                  <p className="mt-1 text-xs text-[#727B8C]">
                    Upload your study notes or slides to contribute to EduVault.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className="ev-btn-primary mt-4 text-xs"
                  >
                    Upload Resource
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.map((sub) => {
                    const statusMeta = getStatusBadge(sub.status);
                    const typeBadge = getResourceTypeBadge(sub.resourceType);

                    return (
                      <div
                        key={sub._id}
                        className="rounded-[14px] border border-[#E8EAF1] p-4 sm:p-5 bg-white"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.bg} ${statusMeta.text}`}
                              >
                                {statusMeta.label}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${typeBadge.bg} ${typeBadge.text}`}
                              >
                                {typeBadge.label}
                              </span>
                              <span className="text-xs font-medium text-[#6C63B5]">
                                {sub.subject?.name}
                              </span>
                            </div>

                            <h3 className="text-base font-semibold text-[#26334A]">{sub.title}</h3>
                            <p className="text-xs text-[#727B8C]">
                              Topic: {sub.topic} • {formatFileSize(sub.fileSize)} • Submitted{' '}
                              {formatDate(sub.createdAt)}
                            </p>
                          </div>

                          {/* Role-based Actions by Status */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Link
                              to={`/resources/${sub._id}`}
                              className="ev-btn-secondary py-1.5 px-3 text-xs"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              View
                            </Link>

                            {sub.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditingSubmission(sub)}
                                  className="ev-btn-secondary py-1.5 px-3 text-xs"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingSubmission(sub)}
                                  className="rounded-[10px] border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </>
                            )}

                            {sub.status === 'rejected' && (
                              <button
                                type="button"
                                onClick={() => setEditingSubmission(sub)}
                                className="ev-btn-primary py-1.5 px-3 text-xs"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Edit & Resubmit
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-[#727B8C]">{statusMeta.description}</p>

                        {sub.status === 'rejected' && sub.rejectionReason && (
                          <div className="mt-3 flex items-start gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                            <div>
                              <strong className="font-semibold">Rejection Reason:</strong>{' '}
                              {sub.rejectionReason}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === 'bookmarks' && (
            <section className="ev-card p-6">
              <h2 className="text-lg font-bold text-[#26334A] mb-4">All Bookmarked Resources</h2>
              {bookmarks.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#727B8C]">
                  You have not bookmarked any resources yet.{' '}
                  <Link to="/explore" className="font-semibold text-[#6C63B5] hover:underline">
                    Explore materials
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#E8EAF1]">
                  {bookmarks.map(({ _id, resource, createdAt }) => (
                    <div
                      key={_id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/resources/${resource._id}`}
                          className="text-base font-semibold text-[#26334A] hover:text-[#6C63B5]"
                        >
                          {resource.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#727B8C]">
                          {resource.subject?.name} • {resource.topic} • {resource.resourceType} (
                          {formatFileSize(resource.fileSize)}) • Saved {formatDate(createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to={`/resources/${resource._id}`}
                          className="ev-btn-secondary py-1.5 px-3 text-xs"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View
                        </Link>
                        <a
                          href={getDownloadUrl(resource._id)}
                          download
                          className="ev-btn-primary py-1.5 px-3 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(resource)}
                          className="rounded-[10px] border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'recent' && (
            <section className="ev-card p-6">
              <h2 className="text-lg font-bold text-[#26334A] mb-4">Recently Viewed Materials</h2>
              {recentlyViewed.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#727B8C]">
                  <FolderOpen className="mx-auto h-8 w-8 text-[#A5A0D5] mb-2" />
                  Resources you open will appear here for quick access.
                </div>
              ) : (
                <div className="divide-y divide-[#E8EAF1]">
                  {recentlyViewed.map((item) => (
                    <div
                      key={item._id}
                      className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <Link
                          to={`/resources/${item._id}`}
                          className="text-sm font-semibold text-[#26334A] hover:text-[#6C63B5]"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-[#727B8C]">
                          {item.subject?.name} • {item.topic} • Viewed {formatDate(item.viewedAt)}
                        </p>
                      </div>
                      <Link
                        to={`/resources/${item._id}`}
                        className="ev-btn-secondary py-1.5 px-3 text-xs self-start sm:self-auto"
                      >
                        Reopen
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'profile' && (
            <section className="ev-card p-6">
              <h2 className="text-lg font-bold text-[#26334A] mb-4">Account Information</h2>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div className="rounded-[12px] bg-[#F7F8FC] p-4 border border-[#E8EAF1]">
                  <dt className="text-xs text-[#727B8C]">Full Name</dt>
                  <dd className="mt-1 font-semibold text-[#26334A]">{user?.name}</dd>
                </div>
                <div className="rounded-[12px] bg-[#F7F8FC] p-4 border border-[#E8EAF1]">
                  <dt className="text-xs text-[#727B8C]">Email Address</dt>
                  <dd className="mt-1 font-semibold text-[#26334A]">{user?.email}</dd>
                </div>
                <div className="rounded-[12px] bg-[#F7F8FC] p-4 border border-[#E8EAF1]">
                  <dt className="text-xs text-[#727B8C]">Account Role</dt>
                  <dd className="mt-1 font-semibold capitalize text-[#6C63B5]">{user?.role}</dd>
                </div>
                <div className="rounded-[12px] bg-[#F7F8FC] p-4 border border-[#E8EAF1]">
                  <dt className="text-xs text-[#727B8C]">Member Since</dt>
                  <dd className="mt-1 font-semibold text-[#26334A]">{formatDate(user?.createdAt)}</dd>
                </div>
              </dl>
            </section>
          )}
        </div>
      </div>

      {/* Edit / Resubmit Submission Modal */}
      {editingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="ev-card w-full max-w-2xl p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EAF1] mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#26334A]">
                  {editingSubmission.status === 'rejected'
                    ? 'Edit & Resubmit Material'
                    : 'Edit Pending Submission'}
                </h2>
                {editingSubmission.status === 'rejected' && editingSubmission.rejectionReason && (
                  <p className="mt-0.5 text-xs text-rose-600">
                    Previous feedback: {editingSubmission.rejectionReason}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setEditingSubmission(null)}
                className="text-[#727B8C] hover:text-[#26334A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <UploadResourceForm
              subjects={subjects}
              initialResource={editingSubmission}
              requireFile={false}
              submitLabel={
                editingSubmission.status === 'rejected'
                  ? 'Save & Resubmit for Review'
                  : 'Save Changes'
              }
              onSuccess={handleEditSuccess}
              onCancel={() => setEditingSubmission(null)}
            />
          </div>
        </div>
      )}

      {/* Delete Pending Submission Confirmation Modal */}
      {deletingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm">
          <div className="ev-card w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-[#26334A]">Delete Pending Submission?</h2>
            <p className="mt-2 text-sm text-[#727B8C]">
              Are you sure you want to remove{' '}
              <strong className="text-[#26334A]">{deletingSubmission.title}</strong>? This action
              cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingSubmission(null)}
                className="ev-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={handleConfirmDelete}
                className="rounded-[12px] bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deletingBusy ? 'Deleting...' : 'Delete Submission'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
