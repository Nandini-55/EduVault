import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookMarked,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Materials' },
  { to: '/subjects', label: 'Subjects' },
  { to: '/about', label: 'About' },
];

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-[10px] ${
      isActive
        ? 'text-[#6C63B5] bg-[#F0EFF9]'
        : 'text-[#727B8C] hover:text-[#26334A] hover:bg-[#F7F8FC]'
    }`;

  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-[#E8EAF1]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#6C63B5] text-white shadow-sm transition group-hover:bg-[#574FA0]">
            <BookMarked className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight text-[#26334A]">EduVault</span>
            <span className="text-[11px] font-medium text-[#727B8C]">Material Repository</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth / User Menu */}
        <div className="hidden md:flex items-center gap-2.5">
          {!user ? (
            <>
              <Link to="/login" className="ev-btn-secondary py-2 px-3.5">
                Log in
              </Link>
              <Link to="/register" className="ev-btn-primary py-2 px-4">
                Register
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              {user.role === 'student' && (
                <Link
                  to="/dashboard?tab=upload"
                  className="ev-btn-primary py-2 px-3.5 text-xs"
                >
                  <UploadCloud className="h-4 w-4" />
                  Upload Resource
                </Link>
              )}
              <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-[12px] border border-[#E8EAF1] bg-white px-3 py-1.5 text-sm font-medium text-[#26334A] transition hover:border-[#A5A0D5]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0EFF9] text-xs font-semibold text-[#6C63B5]">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[130px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-[#727B8C]" />
              </button>

              {menuOpen && (
                <div className="glass-overlay absolute right-0 mt-2 w-56 rounded-[14px] border border-[#E8EAF1] p-1.5 shadow-glass">
                  <div className="border-b border-[#E8EAF1] px-3 py-2 mb-1">
                    <p className="text-sm font-semibold text-[#26334A] truncate">{user.name}</p>
                    <p className="text-xs text-[#727B8C] truncate">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-[#F0EFF9] px-2 py-0.5 text-[11px] font-medium capitalize text-[#6C63B5]">
                      {user.role}
                    </span>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-[#26334A] hover:bg-[#F7F8FC]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#6C63B5]" />
                    Student Dashboard
                  </Link>
                  {user.role === 'student' && (
                    <Link
                      to="/dashboard?tab=upload"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-[#26334A] hover:bg-[#F7F8FC]"
                    >
                      <UploadCloud className="h-4 w-4 text-[#6C63B5]" />
                      Upload Resource
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-[#26334A] hover:bg-[#F7F8FC]"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#6C63B5]" />
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden rounded-[10px] border border-[#E8EAF1] bg-white p-2 text-[#26334A]"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E8EAF1] bg-white px-4 py-4 space-y-2">
          <div className="flex flex-col space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="pt-3 border-t border-[#E8EAF1] flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="ev-btn-secondary w-full"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="ev-btn-primary w-full"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                {user.role === 'student' && (
                  <Link
                    to="/dashboard?tab=upload"
                    onClick={() => setMobileOpen(false)}
                    className="ev-btn-primary w-full justify-start"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Upload Resource
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="ev-btn-secondary w-full justify-start"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#6C63B5]" />
                  Student Dashboard
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="ev-btn-secondary w-full justify-start"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#6C63B5]" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ev-btn-secondary w-full justify-start text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
