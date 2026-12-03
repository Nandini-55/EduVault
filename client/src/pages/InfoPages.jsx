import { BookOpen, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="ev-card p-7 sm:p-10">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#F0EFF9] px-3 py-1 text-xs font-semibold text-[#6C63B5]">
        <BookOpen className="h-3.5 w-3.5" />
        About EduVault
      </div>
      <h1 className="mt-4 text-3xl font-bold text-[#26334A]">
        Built for Focused, Distraction-Free Study
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#727B8C]">
        EduVault is a centralized e-learning material repository created for college students and
        educators. Instead of hunting through scattered folders and chat threads before exams,
        students can search, filter, preview, bookmark, and download verified lecture notes,
        slides, and reference guides in one calm workspace.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[14px] border border-[#E8EAF1] bg-[#F7F8FC] p-4">
          <CheckCircle2 className="h-5 w-5 text-[#6C63B5]" />
          <h2 className="mt-2.5 text-sm font-semibold text-[#26334A]">Structured Library</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#727B8C]">
            Materials categorized by core subjects, topics, and file formats.
          </p>
        </div>
        <div className="rounded-[14px] border border-[#E8EAF1] bg-[#F7F8FC] p-4">
          <ShieldCheck className="h-5 w-5 text-[#6C63B5]" />
          <h2 className="mt-2.5 text-sm font-semibold text-[#26334A]">Curated Uploads</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#727B8C]">
            Role-based administration ensures every resource is reviewed before publishing.
          </p>
        </div>
        <div className="rounded-[14px] border border-[#E8EAF1] bg-[#F7F8FC] p-4">
          <BookOpen className="h-5 w-5 text-[#6C63B5]" />
          <h2 className="mt-2.5 text-sm font-semibold text-[#26334A]">Personal Bookmarks</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#727B8C]">
            Save essential materials directly to your student dashboard for quick revision.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/explore" className="ev-btn-primary">
          Explore Materials
        </Link>
        <Link to="/subjects" className="ev-btn-secondary">
          Browse Subjects
        </Link>
      </div>
    </div>
  </div>
);

export const ContactPage = () => (
  <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="ev-card p-7 sm:p-10">
      <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#EAF0FA] text-[#26334A]">
        <Mail className="h-5 w-5" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-[#26334A]">Contact EduVault Support</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#727B8C]">
        Have a question about an uploaded resource, subject request, or student account access?
        Reach out to the repository administration team.
      </p>
      <div className="mt-6 rounded-[14px] border border-[#E8EAF1] bg-[#F7F8FC] p-5 text-sm space-y-2">
        <p className="text-[#26334A]">
          <strong>Academic Support Email:</strong> support@eduvault.edu
        </p>
        <p className="text-[#727B8C]">
          Administrators can upload, edit, and organize materials directly from the Admin Dashboard.
        </p>
      </div>
    </div>
  </div>
);

export const PrivacyPage = () => (
  <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="ev-card p-7 sm:p-10 space-y-4">
      <h1 className="text-2xl font-bold text-[#26334A]">Privacy Policy</h1>
      <p className="text-sm leading-relaxed text-[#727B8C]">
        EduVault collects only the minimum information required to provide student authentication
        and personalized bookmarks (name, email address, and encrypted password hash).
      </p>
      <p className="text-sm leading-relaxed text-[#727B8C]">
        Authentication sessions use HTTP-only cookies. Passwords are hashed using bcrypt and are
        never stored or transmitted in plain text.
      </p>
    </div>
  </div>
);

export const TermsPage = () => (
  <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="ev-card p-7 sm:p-10 space-y-4">
      <h1 className="text-2xl font-bold text-[#26334A]">Terms and Conditions</h1>
      <p className="text-sm leading-relaxed text-[#727B8C]">
        All educational resources hosted on EduVault are intended strictly for personal academic
        study, coursework preparation, and classroom reference.
      </p>
      <p className="text-sm leading-relaxed text-[#727B8C]">
        Users agree not to redistribute copyrighted material commercially or attempt unauthorized
        administrative actions against the repository.
      </p>
    </div>
  </div>
);
