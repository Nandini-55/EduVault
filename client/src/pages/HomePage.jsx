import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Download,
  FileCheck2,
  FolderKanban,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { fetchFeaturedResources, fetchPublicStats } from '../services/resourceService';
import { fetchSubjects } from '../services/subjectService';
import { ResourceCard } from '../components/ResourceCard';
import { SubjectCard } from '../components/SubjectCard';

export const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [statsData, featuredData, subjectsData] = await Promise.all([
          fetchPublicStats(),
          fetchFeaturedResources(),
          fetchSubjects(),
        ]);
        if (!active) return;
        setStats(statsData);
        setFeatured(featuredData);
        setSubjects(subjectsData);
        setError('');
      } catch {
        if (!active) return;
        setError('Unable to load live repository data right now. Please check server connectivity.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const statItems = [
    {
      label: 'Learning Resources',
      value: stats ? stats.totalResources : '—',
      icon: BookOpen,
      bg: 'bg-[#F0EFF9]',
      text: 'text-[#6C63B5]',
    },
    {
      label: 'Academic Subjects',
      value: stats ? stats.totalSubjects : '—',
      icon: FolderKanban,
      bg: 'bg-[#EAF0FA]',
      text: 'text-[#26334A]',
    },
    {
      label: 'Total Downloads',
      value: stats ? stats.totalDownloads.toLocaleString() : '—',
      icon: Download,
      bg: 'bg-[#E5F0E9]',
      text: 'text-[#255E3D]',
    },
    {
      label: 'Registered Students',
      value: stats ? stats.totalStudents : '—',
      icon: Users,
      bg: 'bg-[#FFF1D9]',
      text: 'text-[#7C5315]',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EAF1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6C63B5] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Curated Academic Knowledge Hub
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#26334A] sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              Your Learning Resources, All in One Place.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#727B8C] sm:text-lg">
              Discover, organize and access quality educational materials to make your learning
              journey easier.
            </p>

            {/* Hero Search */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center rounded-[16px] border border-[#E8EAF1] bg-white p-2 shadow-card"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727B8C]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, slides, topics (e.g. SQL, Sorting, Machine Learning)..."
                  className="w-full rounded-[12px] bg-transparent py-2.5 pl-10 pr-3 text-sm text-[#26334A] placeholder-[#727B8C]/75 outline-none"
                  aria-label="Search learning resources"
                />
              </div>
              <button type="submit" className="ev-btn-primary px-5 py-2.5">
                Search Library
              </button>
            </form>

            {/* CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/explore" className="ev-btn-primary px-5 py-3">
                Explore Materials
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/subjects" className="ev-btn-secondary px-5 py-3">
                Browse Subjects
              </Link>
            </div>
          </div>

          {/* Calm Academic Bento Illustration */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="ev-card col-span-2 p-5 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#F0EFF9] text-[#6C63B5]">
                      <FileCheck2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#26334A]">Organized Study Vault</p>
                      <p className="text-xs text-[#727B8C]">Lecture PDFs, slide decks & guides</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#E5F0E9] px-2.5 py-1 text-[11px] font-semibold text-[#255E3D]">
                    Verified
                  </span>
                </div>
              </div>

              <div className="ev-card p-4 bg-[#EAF0FA]/60 border-[#D9E4F5]">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#26334A]">
                  In-Browser PDF
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#26334A]">Instant Preview</p>
                <p className="mt-1 text-xs text-[#727B8C]">
                  Read lecture notes right before downloading.
                </p>
              </div>

              <div className="ev-card p-4 bg-[#FFF1D9]/65 border-[#F5E1BC]">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7C5315]">
                  Personal Library
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#26334A]">Smart Bookmarks</p>
                <p className="mt-1 text-xs text-[#727B8C]">
                  Save essential topics to your student dashboard.
                </p>
              </div>

              <div className="ev-card col-span-2 p-4 flex items-center justify-between bg-[#F0EFF9]/65 border-[#DCD8F3]">
                <div>
                  <p className="text-xs font-medium text-[#6C63B5]">Structured by Curriculum</p>
                  <p className="text-sm font-semibold text-[#26334A]">
                    10 Core Computer Science & Math Subjects
                  </p>
                </div>
                <Link
                  to="/subjects"
                  className="rounded-[10px] bg-white px-3 py-1.5 text-xs font-semibold text-[#6C63B5] border border-[#E8EAF1] hover:border-[#6C63B5] transition"
                >
                  View all
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Bento Row */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-[14px] border border-amber-200 bg-[#FFF1D9]/70 px-4 py-3 text-sm text-[#7C5315]">
            {error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="ev-card flex items-center gap-3.5 p-4 sm:p-5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${item.bg} ${item.text}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-[#26334A] sm:text-2xl">{item.value}</p>
                  <p className="text-xs font-medium text-[#727B8C]">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Resources */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#26334A]">Featured Learning Materials</h2>
            <p className="mt-1 text-sm text-[#727B8C]">
              Popular and recently curated study guides, slides, and references.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6C63B5] hover:text-[#574FA0]"
          >
            Explore full library
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="ev-card h-60 animate-pulse bg-white/80 p-5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((res) => (
              <ResourceCard key={res._id} resource={res} />
            ))}
          </div>
        )}
      </section>

      {/* Subject Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#26334A]">Browse by Subject</h2>
            <p className="mt-1 text-sm text-[#727B8C]">
              Jump directly into study materials organized across core academic disciplines.
            </p>
          </div>
          <Link
            to="/subjects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6C63B5] hover:text-[#574FA0]"
          >
            All subjects
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.slice(0, 8).map((subject, idx) => (
            <SubjectCard key={subject._id} subject={subject} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
};
