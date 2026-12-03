import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileUp,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  approveAdminSubmission,
  createAdminSubject,
  deleteAdminResource,
  deleteAdminSubject,
  fetchAdminDashboard,
  fetchAdminResources,
  fetchAdminSubmissions,
  fetchAdminUsers,
  rejectAdminSubmission,
  toggleAdminUserStatus,
  updateAdminResource,
  updateAdminSubject,
} from '../services/adminService';
import { fetchSubjects } from '../services/subjectService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  formatDate,
  formatFileSize,
  getDownloadUrl,
  getResourceTypeBadge,
  getStatusBadge,
  RESOURCE_TYPES,
} from '../utils/formatters';
import { UploadResourceForm } from '../components/UploadResourceForm';

export const AdminDashboardPage = () => {
  const { user, showToast } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const [stats, setStats] = useState(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Submission Moderation State
  const [submissions, setSubmissions] = useState([]);
  const [submissionSummary, setSubmissionSummary] = useState({
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [subStatusFilter, setSubStatusFilter] = useState('pending');
  const [subSearch, setSubSearch] = useState('');
  const [subLoading, setSubLoading] = useState(false);

  // Approval / Rejection Modals
  const [approvingItem, setApprovingItem] = useState(null);
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [moderationBusy, setModerationBusy] = useState(false);

  // Resource filters
  const [resSearch, setResSearch] = useState('');
  const [resSubject, setResSubject] = useState('');
  const [resType, setResType] = useState('');
  const [resStatus, setResStatus] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Edit & Delete resource modals
  const [editingResource, setEditingResource] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingResource, setDeletingResource] = useState(null);

  // Subject management modal
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectForm, setSubjectForm] = useState({ name: '', description: '', icon: 'BookOpen' });
  const [savingSubject, setSavingSubject] = useState(false);

  const loadAllOverview = useCallback(async () => {
    try {
      setLoading(true);
      const [dashData, subData] = await Promise.all([fetchAdminDashboard(), fetchSubjects()]);
      setStats(dashData.stats);
      setRecentUploads(dashData.recentUploads || []);
      setSubjects(subData || []);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const loadAdminSubmissions = useCallback(async () => {
    try {
      setSubLoading(true);
      const data = await fetchAdminSubmissions({
        status: subStatusFilter,
        q: subSearch,
      });
      setSubmissions(data.submissions || []);
      setSubmissionSummary(data.summary || { all: 0, pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubLoading(false);
    }
  }, [subStatusFilter, subSearch, showToast]);

  const loadAdminResources = useCallback(async () => {
    try {
      const list = await fetchAdminResources({
        q: resSearch,
        subject: resSubject,
        type: resType,
        status: resStatus,
      });
      setResources(list);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }, [resSearch, resSubject, resType, resStatus, showToast]);

  const loadAdminUsers = useCallback(async () => {
    try {
      const list = await fetchAdminUsers(userSearch);
      setUsers(list);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }, [userSearch, showToast]);

  useEffect(() => {
    loadAllOverview();
  }, [loadAllOverview]);

  useEffect(() => {
    if (activeTab === 'approvals') {
      loadAdminSubmissions();
    } else if (activeTab === 'resources') {
      loadAdminResources();
    } else if (activeTab === 'users') {
      loadAdminUsers();
    }
  }, [activeTab, loadAdminSubmissions, loadAdminResources, loadAdminUsers]);

  const handleConfirmApprove = async () => {
    if (!approvingItem) return;
    try {
      setModerationBusy(true);
      const data = await approveAdminSubmission(approvingItem._id);
      showToast(data.message || 'Submission approved and published.');
      setApprovingItem(null);
      await Promise.all([loadAdminSubmissions(), loadAllOverview()]);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setModerationBusy(false);
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectingItem) return;
    if (rejectionReason.trim().length < 5) {
      showToast('Please enter a clear rejection reason (at least 5 characters).', 'error');
      return;
    }
    try {
      setModerationBusy(true);
      const data = await rejectAdminSubmission(rejectingItem._id, rejectionReason.trim());
      showToast(data.message || 'Submission rejected.', 'info');
      setRejectingItem(null);
      setRejectionReason('');
      await Promise.all([loadAdminSubmissions(), loadAllOverview()]);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setModerationBusy(false);
    }
  };

  const handleAdminUploadSuccess = async () => {
    showToast('Learning material uploaded and published!');
    await loadAllOverview();
    setActiveTab('resources');
  };

  const openEditModal = (resItem) => {
    setEditingResource(resItem);
    setEditForm({
      title: resItem.title,
      description: resItem.description,
      subject: resItem.subject?._id || resItem.subject,
      topic: resItem.topic,
      resourceType: resItem.resourceType,
      tags: (resItem.tags || []).join(', '),
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingResource) return;
    try {
      setSavingEdit(true);
      await updateAdminResource(editingResource._id, editForm);
      showToast('Resource updated successfully.');
      setEditingResource(null);
      await Promise.all([loadAdminResources(), loadAllOverview()]);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingResource) return;
    try {
      await deleteAdminResource(deletingResource._id);
      showToast('Resource deleted.', 'info');
      setDeletingResource(null);
      await Promise.all([loadAdminResources(), loadAllOverview()]);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleToggleUser = async (targetUser) => {
    try {
      const data = await toggleAdminUserStatus(targetUser._id);
      showToast(data.message);
      await loadAdminUsers();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const openSubjectModal = (sub = null) => {
    setEditingSubject(sub);
    setSubjectForm({
      name: sub?.name || '',
      description: sub?.description || '',
      icon: sub?.icon || 'BookOpen',
    });
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    try {
      setSavingSubject(true);
      if (editingSubject) {
        await updateAdminSubject(editingSubject._id, subjectForm);
        showToast('Subject updated.');
      } else {
        await createAdminSubject(subjectForm);
        showToast('Subject created.');
      }
      setSubjectModalOpen(false);
      await loadAllOverview();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingSubject(false);
    }
  };

  const handleDeleteSubject = async (sub) => {
    try {
      await deleteAdminSubject(sub._id);
      showToast('Subject removed.', 'info');
      await loadAllOverview();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const pendingCount = stats?.pendingSubmissions ?? 0;

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'approvals',
      label: 'Resource Approvals',
      icon: ClipboardCheck,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { id: 'resources', label: 'Manage Resources', icon: BookOpen },
    { id: 'upload', label: 'Upload Material', icon: UploadCloud },
    { id: 'subjects', label: 'Manage Subjects', icon: FolderKanban },
    { id: 'users', label: 'Registered Users', icon: Users },
  ];

  const statCards = [
    {
      label: 'Published Resources',
      value: stats?.totalResources ?? '—',
      icon: BookOpen,
      bg: 'bg-[#F0EFF9]',
      text: 'text-[#6C63B5]',
    },
    {
      label: 'Pending Approvals',
      value: stats?.pendingSubmissions ?? '—',
      icon: Clock,
      bg: 'bg-[#FFF1D9]',
      text: 'text-[#7C5315]',
    },
    {
      label: 'Registered Students',
      value: stats?.totalStudents ?? '—',
      icon: Users,
      bg: 'bg-[#EAF0FA]',
      text: 'text-[#26334A]',
    },
    {
      label: 'Total Downloads',
      value: stats?.totalDownloads?.toLocaleString() ?? '—',
      icon: Download,
      bg: 'bg-[#E5F0E9]',
      text: 'text-[#255E3D]',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Admin Sidebar */}
        <aside className="lg:col-span-3">
          <div className="ev-card p-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E8EAF1]">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#6C63B5] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#26334A]">Admin Console</p>
                <p className="truncate text-xs text-[#727B8C]">{user?.email}</p>
              </div>
            </div>

            <nav className="mt-3 flex gap-1.5 overflow-x-auto lg:flex-col">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-2.5 rounded-[12px] px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-[#6C63B5] text-white'
                        : 'text-[#727B8C] hover:bg-[#F7F8FC] hover:text-[#26334A]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge !== null && item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          active
                            ? 'bg-white text-[#6C63B5]'
                            : 'bg-[#FFF1D9] text-[#7C5315]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#26334A]">Repository Overview</h1>
                  <p className="text-sm text-[#727B8C]">
                    Monitor published materials, pending student submissions, and repository metrics.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="ev-btn-primary"
                >
                  <FileUp className="h-4 w-4" />
                  Upload Material
                </button>
              </div>

              {pendingCount > 0 && (
                <div className="ev-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-[#F5E1BC] bg-[#FFF1D9]/65 p-5">
                  <div>
                    <p className="text-sm font-semibold text-[#7C5315]">
                      {pendingCount} student {pendingCount === 1 ? 'submission is' : 'submissions are'}{' '}
                      waiting for your review
                    </p>
                    <p className="text-xs text-[#7C5315]/85">
                      Approve valid contributions to publish them, or reject with helpful feedback.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubStatusFilter('pending');
                      setActiveTab('approvals');
                    }}
                    className="ev-btn-primary py-2 text-xs shrink-0"
                  >
                    Review Submissions
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {statCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="ev-card p-5">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${card.bg} ${card.text}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-2xl font-bold text-[#26334A]">{card.value}</p>
                      <p className="text-xs font-medium text-[#727B8C]">{card.label}</p>
                    </div>
                  );
                })}
              </div>

              {/* Submission Status Breakdown */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="ev-card p-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#727B8C]">Total Approved</span>
                  <span className="rounded-full bg-[#E5F0E9] px-2.5 py-0.5 text-xs font-bold text-[#255E3D]">
                    {stats?.approvedSubmissions ?? 0}
                  </span>
                </div>
                <div className="ev-card p-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#727B8C]">Waiting Review</span>
                  <span className="rounded-full bg-[#FFF1D9] px-2.5 py-0.5 text-xs font-bold text-[#7C5315]">
                    {stats?.pendingSubmissions ?? 0}
                  </span>
                </div>
                <div className="ev-card p-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#727B8C]">Rejected</span>
                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    {stats?.rejectedSubmissions ?? 0}
                  </span>
                </div>
              </div>

              <section className="ev-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#26334A]">Recent Upload History</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('resources')}
                    className="text-xs font-semibold text-[#6C63B5] hover:underline"
                  >
                    Manage all resources
                  </button>
                </div>

                {loading ? (
                  <div className="h-40 animate-pulse rounded-[12px] bg-[#F7F8FC]" />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E8EAF1] text-xs uppercase text-[#727B8C]">
                          <th className="pb-3 font-semibold">Title</th>
                          <th className="pb-3 font-semibold">Contributor</th>
                          <th className="pb-3 font-semibold">Status</th>
                          <th className="pb-3 font-semibold">Type</th>
                          <th className="pb-3 font-semibold">Uploaded</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8EAF1]">
                        {recentUploads.map((item) => {
                          const badge = getResourceTypeBadge(item.resourceType);
                          const statusMeta = getStatusBadge(item.status);
                          return (
                            <tr key={item._id} className="hover:bg-[#F7F8FC]/60">
                              <td className="py-3 pr-4 font-medium text-[#26334A]">
                                <Link
                                  to={`/resources/${item._id}`}
                                  className="hover:text-[#6C63B5]"
                                >
                                  {item.title}
                                </Link>
                              </td>
                              <td className="py-3 pr-4 text-[#727B8C]">
                                {item.uploadedBy?.name || 'Admin'}
                              </td>
                              <td className="py-3 pr-4">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.bg} ${statusMeta.text}`}
                                >
                                  {statusMeta.label}
                                </span>
                              </td>
                              <td className="py-3 pr-4">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.bg} ${badge.text}`}
                                >
                                  {badge.label}
                                </span>
                              </td>
                              <td className="py-3 text-[#727B8C]">{formatDate(item.createdAt)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'approvals' && (
            <section className="ev-card p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-[#26334A]">Resource Approvals</h1>
                  <p className="text-xs text-[#727B8C]">
                    Review student-submitted materials before publishing them to the public library.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727B8C]" />
                  <input
                    type="text"
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Search title or student..."
                    className="ev-input pl-9 py-2"
                  />
                </div>
              </div>

              {/* Status Tabs */}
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
                    onClick={() => setSubStatusFilter(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      subStatusFilter === tab.key
                        ? 'bg-[#6C63B5] text-white'
                        : 'bg-[#F7F8FC] border border-[#E8EAF1] text-[#727B8C] hover:border-[#A5A0D5]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {subLoading ? (
                <div className="h-44 animate-pulse rounded-[14px] bg-[#F7F8FC]" />
              ) : submissions.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[#E8EAF1] bg-[#F7F8FC] p-10 text-center">
                  <ClipboardCheck className="mx-auto h-8 w-8 text-[#A5A0D5]" />
                  <p className="mt-2.5 text-sm font-semibold text-[#26334A]">
                    No submissions found
                  </p>
                  <p className="mt-1 text-xs text-[#727B8C]">
                    Try switching status filters or clearing your search query.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.map((item) => {
                    const statusMeta = getStatusBadge(item.status);
                    const typeBadge = getResourceTypeBadge(item.resourceType);

                    return (
                      <div
                        key={item._id}
                        className="rounded-[14px] border border-[#E8EAF1] p-4 sm:p-5 bg-white"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0 space-y-1.5">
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
                                {item.subject?.name}
                              </span>
                            </div>

                            <h3 className="text-base font-semibold text-[#26334A]">{item.title}</h3>
                            <p className="text-xs text-[#727B8C] line-clamp-2">
                              {item.description}
                            </p>

                            <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#727B8C]">
                              <span>
                                <strong className="text-[#26334A]">Student:</strong>{' '}
                                {item.uploadedBy?.name} ({item.uploadedBy?.email})
                              </span>
                              <span>
                                <strong className="text-[#26334A]">File:</strong> {item.fileName} (
                                {formatFileSize(item.fileSize)})
                              </span>
                              <span>
                                <strong className="text-[#26334A]">Submitted:</strong>{' '}
                                {formatDate(item.createdAt)}
                              </span>
                            </div>

                            {item.status === 'rejected' && item.rejectionReason && (
                              <p className="mt-2 rounded-[10px] bg-rose-50 px-3 py-2 text-xs text-rose-700">
                                <strong>Rejection Reason:</strong> {item.rejectionReason}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Link
                              to={`/resources/${item._id}`}
                              className="ev-btn-secondary py-1.5 px-3 text-xs"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Preview
                            </Link>
                            <a
                              href={getDownloadUrl(item._id)}
                              download
                              className="ev-btn-secondary py-1.5 px-3 text-xs"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </a>

                            {item.status !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => setApprovingItem(item)}
                                className="inline-flex items-center gap-1 rounded-[10px] bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Approve
                              </button>
                            )}

                            {item.status !== 'rejected' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingItem(item);
                                  setRejectionReason('');
                                }}
                                className="inline-flex items-center gap-1 rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === 'resources' && (
            <section className="ev-card p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <h1 className="text-xl font-bold text-[#26334A]">Manage Learning Resources</h1>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="ev-btn-primary py-2 text-xs"
                >
                  <FileUp className="h-4 w-4" />
                  Add New Material
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727B8C]" />
                  <input
                    type="text"
                    value={resSearch}
                    onChange={(e) => setResSearch(e.target.value)}
                    placeholder="Search title, topic, tag..."
                    className="ev-input pl-9 py-2"
                  />
                </div>
                <select
                  value={resSubject}
                  onChange={(e) => setResSubject(e.target.value)}
                  className="ev-input py-2"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((sub) => (
                    <option key={sub._id} value={sub._id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value)}
                  className="ev-input py-2"
                >
                  <option value="">All Types</option>
                  {RESOURCE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={resStatus}
                  onChange={(e) => setResStatus(e.target.value)}
                  className="ev-input py-2"
                >
                  <option value="">All Statuses</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8EAF1] text-xs uppercase text-[#727B8C]">
                      <th className="pb-3 font-semibold">Resource</th>
                      <th className="pb-3 font-semibold">Subject</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Type / Size</th>
                      <th className="pb-3 font-semibold">Downloads</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAF1]">
                    {resources.map((item) => {
                      const badge = getResourceTypeBadge(item.resourceType);
                      const statusMeta = getStatusBadge(item.status);
                      return (
                        <tr key={item._id} className="hover:bg-[#F7F8FC]/60">
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-[#26334A]">{item.title}</p>
                            <p className="text-xs text-[#727B8C]">
                              {item.topic} • by {item.uploadedBy?.name || 'Admin'}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4 text-[#727B8C]">{item.subject?.name}</td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusMeta.bg} ${statusMeta.text}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${badge.bg} ${badge.text}`}
                            >
                              {badge.label}
                            </span>
                            <span className="ml-2 text-xs text-[#727B8C]">
                              {formatFileSize(item.fileSize)}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 text-[#26334A]">{item.downloadCount}</td>
                          <td className="py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="rounded-[8px] border border-[#E8EAF1] p-1.5 text-[#26334A] hover:border-[#6C63B5] hover:text-[#6C63B5]"
                                title="Edit resource"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingResource(item)}
                                className="rounded-[8px] border border-[#E8EAF1] p-1.5 text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                                title="Delete resource"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {resources.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-sm text-[#727B8C]">
                          No resources match the current filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'upload' && (
            <section className="ev-card p-6 sm:p-7">
              <div className="mb-5">
                <h1 className="text-xl font-bold text-[#26334A]">Upload Learning Material</h1>
                <p className="mt-1 text-sm text-[#727B8C]">
                  Resources uploaded by an administrator are approved and published immediately.
                </p>
              </div>
              <UploadResourceForm
                subjects={subjects}
                submitLabel="Publish Resource"
                onSuccess={handleAdminUploadSuccess}
                onCancel={() => setActiveTab('resources')}
              />
            </section>
          )}

          {activeTab === 'subjects' && (
            <section className="ev-card p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-[#26334A]">Manage Subjects</h1>
                  <p className="text-xs text-[#727B8C]">
                    Create, rename, or update academic subject categories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openSubjectModal()}
                  className="ev-btn-primary py-2 text-xs self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" />
                  Add Subject
                </button>
              </div>

              <div className="divide-y divide-[#E8EAF1]">
                {subjects.map((sub) => (
                  <div
                    key={sub._id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#26334A]">
                        {sub.name}{' '}
                        <span className="ml-2 rounded-full bg-[#F7F8FC] border border-[#E8EAF1] px-2 py-0.5 text-[11px] font-medium text-[#727B8C]">
                          {sub.resourceCount ?? 0} published
                        </span>
                      </p>
                      <p className="text-xs text-[#727B8C]">{sub.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openSubjectModal(sub)}
                        className="ev-btn-secondary py-1.5 px-3 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubject(sub)}
                        className="rounded-[10px] border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'users' && (
            <section className="ev-card p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-[#26334A]">Registered Users</h1>
                  <p className="text-xs text-[#727B8C]">
                    View student accounts and manage repository access.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727B8C]" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="ev-input pl-9 py-2"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8EAF1] text-xs uppercase text-[#727B8C]">
                      <th className="pb-3 font-semibold">Name</th>
                      <th className="pb-3 font-semibold">Email</th>
                      <th className="pb-3 font-semibold">Role</th>
                      <th className="pb-3 font-semibold">Joined</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAF1]">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-[#F7F8FC]/60">
                        <td className="py-3.5 pr-4 font-medium text-[#26334A]">{u.name}</td>
                        <td className="py-3.5 pr-4 text-[#727B8C]">{u.email}</td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              u.role === 'admin'
                                ? 'bg-[#F0EFF9] text-[#6C63B5]'
                                : 'bg-[#EAF0FA] text-[#26334A]'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-[#727B8C]">{formatDate(u.createdAt)}</td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              u.isActive
                                ? 'bg-[#E5F0E9] text-[#255E3D]'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          {u.role === 'student' ? (
                            <button
                              type="button"
                              onClick={() => handleToggleUser(u)}
                              className="ev-btn-secondary py-1 px-3 text-xs"
                            >
                              {u.isActive ? 'Suspend' : 'Activate'}
                            </button>
                          ) : (
                            <span className="text-xs text-[#727B8C]">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Approve Confirmation Modal */}
      {approvingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm">
          <div className="ev-card w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-[#26334A]">Approve & Publish Submission?</h2>
            <p className="mt-2 text-sm text-[#727B8C]">
              Approving <strong className="text-[#26334A]">{approvingItem.title}</strong> by{' '}
              {approvingItem.uploadedBy?.name} will make it immediately searchable and downloadable in
              the public repository.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setApprovingItem(null)}
                className="ev-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={moderationBusy}
                onClick={handleConfirmApprove}
                className="rounded-[12px] bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {moderationBusy ? 'Approving...' : 'Confirm Approval'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm">
          <div className="ev-card w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EAF1]">
              <h2 className="text-lg font-bold text-[#26334A]">Reject Submission</h2>
              <button
                type="button"
                onClick={() => setRejectingItem(null)}
                className="text-[#727B8C] hover:text-[#26334A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmReject} className="mt-4 space-y-4">
              <p className="text-xs text-[#727B8C]">
                Provide a clear reason for rejecting{' '}
                <strong className="text-[#26334A]">{rejectingItem.title}</strong>. The student will
                see this feedback in My Submissions and can edit and resubmit.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1.5">
                  Rejection Reason *
                </label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Missing topic summary or unreadable scan quality..."
                  className="ev-input"
                  required
                />
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRejectingItem(null)}
                  className="ev-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={moderationBusy}
                  className="rounded-[12px] bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {moderationBusy ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Resource Modal */}
      {editingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm">
          <div className="ev-card w-full max-w-lg p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EAF1]">
              <h2 className="text-lg font-bold text-[#26334A]">Edit Resource</h2>
              <button
                type="button"
                onClick={() => setEditingResource(null)}
                className="text-[#727B8C] hover:text-[#26334A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">Title</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="ev-input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#26334A] mb-1">Subject</label>
                  <select
                    value={editForm.subject}
                    onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                    className="ev-input"
                  >
                    {subjects.map((sub) => (
                      <option key={sub._id} value={sub._id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#26334A] mb-1">Type</label>
                  <select
                    value={editForm.resourceType}
                    onChange={(e) => setEditForm({ ...editForm, resourceType: e.target.value })}
                    className="ev-input"
                  >
                    {RESOURCE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">Topic</label>
                <input
                  type="text"
                  value={editForm.topic}
                  onChange={(e) => setEditForm({ ...editForm, topic: e.target.value })}
                  className="ev-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="ev-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.tags}
                  onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                  className="ev-input"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingResource(null)}
                  className="ev-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingEdit} className="ev-btn-primary">
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Resource Confirmation Modal */}
      {deletingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm">
          <div className="ev-card w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-[#26334A]">Delete Learning Resource?</h2>
            <p className="mt-2 text-sm text-[#727B8C]">
              Are you sure you want to permanently remove{' '}
              <strong className="text-[#26334A]">{deletingResource.title}</strong>? This action
              cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingResource(null)}
                className="ev-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-[12px] bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-700"
              >
                Delete Resource
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      {subjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#26334A]/40 p-4 backdrop-blur-sm">
          <div className="ev-card w-full max-w-md p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EAF1]">
              <h2 className="text-lg font-bold text-[#26334A]">
                {editingSubject ? 'Edit Subject' : 'Add Subject'}
              </h2>
              <button
                type="button"
                onClick={() => setSubjectModalOpen(false)}
                className="text-[#727B8C] hover:text-[#26334A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">
                  Subject Name *
                </label>
                <input
                  type="text"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="ev-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={subjectForm.description}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, description: e.target.value })
                  }
                  className="ev-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26334A] mb-1">
                  Icon Key
                </label>
                <select
                  value={subjectForm.icon}
                  onChange={(e) => setSubjectForm({ ...subjectForm, icon: e.target.value })}
                  className="ev-input"
                >
                  {[
                    'BookOpen',
                    'Code2',
                    'GitBranch',
                    'Database',
                    'Network',
                    'Sigma',
                    'BrainCircuit',
                    'BarChart3',
                    'Globe',
                    'Cpu',
                    'CircuitBoard',
                  ].map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubjectModalOpen(false)}
                  className="ev-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingSubject} className="ev-btn-primary">
                  {savingSubject ? 'Saving...' : 'Save Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
