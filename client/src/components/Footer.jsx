import { Link } from 'react-router-dom';
import { BookMarked, Mail } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-[#E8EAF1] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#6C63B5] text-white">
                <BookMarked className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-[#26334A]">EduVault</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#727B8C]">
              A calm, distraction-free e-learning material repository designed for college
              students to discover, preview, bookmark, and download verified academic resources.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#26334A]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#727B8C]">
              <li>
                <Link to="/about" className="hover:text-[#6C63B5] transition-colors">
                  About EduVault
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#6C63B5] transition-colors">
                  Explore Resources
                </Link>
              </li>
              <li>
                <Link to="/subjects" className="hover:text-[#6C63B5] transition-colors">
                  Browse Subjects
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#26334A]">
              Support & Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#727B8C]">
              <li>
                <Link to="/contact" className="inline-flex items-center gap-1.5 hover:text-[#6C63B5] transition-colors">
                  <Mail className="h-3.5 w-3.5" />
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#6C63B5] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#6C63B5] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#E8EAF1] pt-6 text-xs text-[#727B8C] sm:flex-row">
          <p>© {new Date().getFullYear()} EduVault – E-Learning Material Repository.</p>
          <p>Built for focused study sessions and academic collaboration.</p>
        </div>
      </div>
    </footer>
  );
};
