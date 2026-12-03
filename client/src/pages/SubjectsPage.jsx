import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { fetchSubjects } from '../services/subjectService';
import { SubjectCard } from '../components/SubjectCard';
import { extractErrorMessage } from '../services/api';

export const SubjectsPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchSubjects();
        setSubjects(data);
      } catch (err) {
        setError(extractErrorMessage(err, 'Failed to load subjects.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = subjects.filter(
    (s) =>
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.description.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#26334A]">Academic Subjects</h1>
          <p className="mt-1.5 text-sm text-[#727B8C]">
            Select a subject category to explore all curated study guides, slides, and notes.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727B8C]" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter subjects..."
            className="ev-input pl-10"
            aria-label="Filter subjects"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="ev-card h-48 animate-pulse p-5" />
          ))}
        </div>
      ) : error ? (
        <div className="ev-card p-8 text-center text-sm text-rose-600">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="ev-card p-10 text-center text-sm text-[#727B8C]">
          No subjects match "{filter}".
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((subject, idx) => (
            <SubjectCard key={subject._id} subject={subject} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};
