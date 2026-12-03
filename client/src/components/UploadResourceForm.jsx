import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, UploadCloud } from 'lucide-react';
import { formatFileSize, RESOURCE_TYPES } from '../utils/formatters';
import { submitResource, updateResourceSubmission } from '../services/resourceService';
import { extractErrorMessage } from '../services/api';

const ALLOWED_EXT_REGEX = /\.(pdf|ppt|pptx|doc|docx|xls|xlsx|txt|zip|mp4)$/i;
const MAX_FILE_BYTES = 50 * 1024 * 1024;

export const UploadResourceForm = ({
  subjects = [],
  initialResource = null,
  submitLabel = 'Submit Resource',
  requireFile = true,
  onSuccess,
  onCancel,
}) => {
  const [form, setForm] = useState({
    title: initialResource?.title || '',
    description: initialResource?.description || '',
    subject: initialResource?.subject?._id || initialResource?.subject || subjects?.[0]?._id || '',
    topic: initialResource?.topic || '',
    resourceType: initialResource?.resourceType || 'PDF',
    tags: (initialResource?.tags || []).join(', '),
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!form.subject && subjects.length > 0) {
      setForm((prev) => ({ ...prev, subject: subjects[0]._id }));
    }
  }, [subjects, form.subject]);

  const handleFilePick = (file) => {
    setError('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ALLOWED_EXT_REGEX.test(file.name)) {
      setError(
        'Unsupported file format. Allowed: PDF, PPT/PPTX, DOC/DOCX, XLS/XLSX, TXT, ZIP, MP4.'
      );
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('File exceeds the 50 MB size limit.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      setError('Resource title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }
    if (!form.subject || !form.topic.trim()) {
      setError('Please select a subject and enter a topic.');
      return;
    }
    if (requireFile && !selectedFile) {
      setError('Please choose a learning material file to upload.');
      return;
    }

    try {
      setSubmitting(true);
      setProgress(0);

      let result;
      if (initialResource) {
        if (selectedFile) {
          const fd = new FormData();
          fd.append('title', form.title.trim());
          fd.append('description', form.description.trim());
          fd.append('subject', form.subject);
          fd.append('topic', form.topic.trim());
          fd.append('resourceType', form.resourceType);
          fd.append('tags', form.tags);
          fd.append('file', selectedFile);
          result = await updateResourceSubmission(initialResource._id, fd, setProgress);
        } else {
          result = await updateResourceSubmission(initialResource._id, {
            title: form.title.trim(),
            description: form.description.trim(),
            subject: form.subject,
            topic: form.topic.trim(),
            resourceType: form.resourceType,
            tags: form.tags,
          });
        }
      } else {
        const fd = new FormData();
        fd.append('title', form.title.trim());
        fd.append('description', form.description.trim());
        fd.append('subject', form.subject);
        fd.append('topic', form.topic.trim());
        fd.append('resourceType', form.resourceType);
        fd.append('tags', form.tags);
        fd.append('file', selectedFile);
        result = await submitResource(fd, setProgress);
      }

      if (!initialResource) {
        setForm({
          title: '',
          description: '',
          subject: subjects?.[0]?._id || '',
          topic: '',
          resourceType: 'PDF',
          tags: '',
        });
        setSelectedFile(null);
        setProgress(0);
      }

      if (onSuccess) {
        await onSuccess(result);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to save resource. Please check your input.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2.5 rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#26334A] mb-1.5">
            Resource Title *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Graph Traversal Algorithms Notes"
            className="ev-input"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#26334A] mb-1.5">Subject *</label>
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="ev-input"
            required
          >
            {subjects.map((sub) => (
              <option key={sub._id} value={sub._id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#26334A] mb-1.5">Topic *</label>
          <input
            type="text"
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            placeholder="e.g. BFS and DFS"
            className="ev-input"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#26334A] mb-1.5">
            Resource Type *
          </label>
          <select
            value={form.resourceType}
            onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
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
        <label className="block text-xs font-semibold text-[#26334A] mb-1.5">Description *</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Summarize key concepts covered in this material..."
          className="ev-input"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#26334A] mb-1.5">
          Keywords / Tags (comma-separated)
        </label>
        <input
          type="text"
          value={form.tags}
          onChange={(e) => setForm({ ...form, tags: e.target.value })}
          placeholder="notes, exam-prep, algorithms"
          className="ev-input"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#26334A] mb-1.5">
          {requireFile ? 'Select Material File *' : 'Replace File (optional)'}
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-[#A5A0D5] bg-[#F7F8FC] px-6 py-6 text-center transition hover:border-[#6C63B5] hover:bg-[#F0EFF9]/40">
          <UploadCloud className="h-7 w-7 text-[#6C63B5]" />
          <span className="mt-2 text-sm font-medium text-[#26334A]">
            {selectedFile
              ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
              : initialResource
              ? `Current: ${initialResource.fileName} — click to replace`
              : 'Click to choose a file from your device'}
          </span>
          <span className="mt-1 text-xs text-[#727B8C]">
            PDF, PPT/PPTX, DOC/DOCX, XLS/XLSX, TXT, ZIP, MP4 up to 50 MB
          </span>
          <input
            type="file"
            className="hidden"
            accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.txt,.zip,.mp4"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
        </label>
      </div>

      {submitting && (
        <div>
          <div className="flex justify-between text-xs font-medium text-[#6C63B5] mb-1">
            <span>Uploading material...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8EAF1]">
            <div
              className="h-full bg-[#6C63B5] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="pt-2 flex justify-end gap-3">
        {onCancel && (
          <button type="button" onClick={onCancel} className="ev-btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="ev-btn-primary px-6">
          <CheckCircle2 className="h-4 w-4" />
          {submitting ? 'Submitting...' : submitLabel}
        </button>
      </div>
    </form>
  );
};
