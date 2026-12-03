import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  FilterX,
  FolderSearch,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { fetchResources } from '../services/resourceService';
import { fetchSubjects } from '../services/subjectService';
import { extractErrorMessage } from '../services/api';
import { ResourceCard } from '../components/ResourceCard';
import { RESOURCE_TYPES } from '../utils/formatters';

export const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [queryInput, setQueryInput] = useState(searchParams.get('q') || '');
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const q = searchParams.get('q') || '';
  const subject = searchParams.get('subject') || '';
  const type = searchParams.get('type') || '';
  const dateRange = searchParams.get('dateRange') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10) || 1;

  useEffect(() => {
    setQueryInput(q);
  }, [q]);

  useEffect(() => {
    fetchSubjects()
      .then(setSubjects)
      .catch(() => {});
  }, []);

  const loadResources = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchResources({
        q,
        subject,
        type,
        dateRange,
        sort,
        page,
        limit: 9,
      });
      setResources(data.resources || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load learning materials.'));
    } finally {
      setLoading(false);
    }
  }, [q, subject, type, dateRange, sort, page]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('q', queryInput.trim());
  };

  const clearFilters = () => {
    setQueryInput('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(q || subject || type || dateRange || sort !== 'newest');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#26334A]">Explore Learning Materials</h1>
        <p className="mt-1.5 text-sm text-[#727B8C]">
          Search across titles, subjects, topics, and keywords using combined filters.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <div className="ev-card p-5 mb-8">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727B8C]" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search by title, subject, topic, description, or keyword..."
              className="ev-input pl-10"
              aria-label="Search materials"
            />
          </div>
          <button type="submit" className="ev-btn-primary px-6">
            Search
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-[#E8EAF1] grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-subject" className="block text-xs font-medium text-[#727B8C] mb-1">
              Subject
            </label>
            <select
              id="filter-subject"
              value={subject}
              onChange={(e) => updateParam('subject', e.target.value)}
              className="ev-input py-2"
            >
              <option value="">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub._id} value={sub.slug}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-type" className="block text-xs font-medium text-[#727B8C] mb-1">
              Resource Type
            </label>
            <select
              id="filter-type"
              value={type}
              onChange={(e) => updateParam('type', e.target.value)}
              className="ev-input py-2"
            >
              <option value="">All Formats</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-date" className="block text-xs font-medium text-[#727B8C] mb-1">
              Upload Date
            </label>
            <select
              id="filter-date"
              value={dateRange}
              onChange={(e) => updateParam('dateRange', e.target.value)}
              className="ev-input py-2"
            >
              <option value="">Any Time</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="block text-xs font-medium text-[#727B8C] mb-1">
              Sort By
            </label>
            <select
              id="filter-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="ev-input py-2"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Downloaded</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#727B8C]">
          <div className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#6C63B5]" />
            <span>
              Showing <strong className="text-[#26334A]">{pagination.total}</strong> matching{' '}
              {pagination.total === 1 ? 'material' : 'materials'}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E8EAF1] bg-[#F7F8FC] px-3 py-1.5 font-medium text-[#6C63B5] hover:border-[#6C63B5] transition"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Area */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="ev-card h-64 animate-pulse p-5 bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="ev-card p-10 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
          <h2 className="mt-3 text-lg font-semibold text-[#26334A]">Could not load resources</h2>
          <p className="mt-1 text-sm text-[#727B8C]">{error}</p>
          <button type="button" onClick={loadResources} className="ev-btn-primary mt-5">
            Try Again
          </button>
        </div>
      ) : resources.length === 0 ? (
        <div className="ev-card p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[16px] bg-[#F0EFF9] text-[#6C63B5]">
            <FolderSearch className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#26334A]">No matching materials found</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#727B8C]">
            Try broadening your search terms or clearing one or more active filters.
          </p>
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="ev-btn-secondary mt-5">
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
                className="ev-btn-secondary py-2 px-3 text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="px-3 text-sm font-medium text-[#727B8C]">
                Page <strong className="text-[#26334A]">{pagination.page}</strong> of{' '}
                <strong className="text-[#26334A]">{pagination.totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => updateParam('page', String(page + 1))}
                className="ev-btn-secondary py-2 px-3 text-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
