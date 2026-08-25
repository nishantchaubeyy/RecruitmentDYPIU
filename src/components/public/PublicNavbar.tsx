import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { X } from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();

  useEffect(() => {
    setSideMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home',        path: '/' },
    { name: 'Careers',     path: '/careers' },
    { name: 'About DYPIU', path: '/about' },
    { name: 'Contact',     path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isApplicant = currentUser.role === 'applicant';

  return (
    <>
      {/* ── Sticky Pill Navbar (Moves/sticks with user while scrolling down) ── */}
      <header className="sticky top-2 z-40 w-full px-4 sm:px-6 lg:px-8 py-2 transition-all duration-200">
        <nav
          className="mx-auto flex items-center justify-between bg-white/95 backdrop-blur-md max-w-[1400px] h-[76px] rounded-[50px] px-4 sm:px-6 lg:pl-8 lg:pr-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-[#E2E8F0]"
          aria-label="Main navigation"
        >
          {/* ── Left: Logo ───────────────────────────────────────────── */}
          <Link
            to="/"
            className="flex-shrink-0 mr-8 lg:mr-12 flex items-center"
            aria-label="D Y Patil International University – Recruitment Portal"
          >
            <img
              src="/DYPIULOGO.png"
              alt="D Y Patil International University"
              className="h-[55px] w-auto object-contain"
            />
          </Link>

          {/* ── Center: Navigation links with / separators ────────────── */}
          <div className="hidden lg:flex items-center gap-0 flex-1">
            {navLinks.map((link, idx) => {
              const active = isActive(link.path);
              return (
                <React.Fragment key={link.name}>
                  <Link
                    to={link.path}
                    className={`px-3 py-1.5 text-[15px] whitespace-nowrap transition-colors ${
                      active
                        ? 'text-[#008670] font-semibold'
                        : 'text-[#111] font-medium hover:text-[#008670]'
                    }`}
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
                  >
                    {link.name}
                  </Link>
                  {idx < navLinks.length - 1 && (
                    <span
                      className="text-[#888] font-light text-[15px] select-none mx-1"
                      aria-hidden="true"
                    >
                      /
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* ── Right: Green Hamburger Button ─────────────────────────── */}
          <button
            onClick={() => setSideMenuOpen(true)}
            className="flex-shrink-0 flex flex-col items-center justify-center gap-[5px] w-[60px] h-[56px] rounded-[40px] bg-[#008670] hover:bg-[#006655] active:bg-[#005544] transition-colors cursor-pointer shadow-sm"
            aria-label="Open navigation menu"
          >
            <span className="block w-[22px] h-[2.5px] bg-white rounded-sm" />
            <span className="block w-[22px] h-[2.5px] bg-white rounded-sm" />
            <span className="block w-[22px] h-[2.5px] bg-white rounded-sm" />
          </button>
        </nav>
      </header>

      {/* ── Slide-in Side Menu ─────────────────────────────────────────── */}
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 ${
          sideMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSideMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 z-50 w-[320px] max-w-[85vw] h-full bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          sideMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Close button */}
        <div className="flex items-center justify-between px-6 h-[72px] border-b border-[#E2E8F0]">
          <img
            src="/DYPIULOGO.png"
            alt="DYPIU"
            className="h-10 w-auto object-contain"
          />
          <button
            onClick={() => setSideMenuOpen(false)}
            className="p-2 rounded-full text-[#444] hover:bg-gray-100 transition"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Links */}
        <nav className="px-4 pt-4 pb-6 space-y-1">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setSideMenuOpen(false)}
                className={`block px-4 py-3 rounded-lg text-[15px] transition-colors ${
                  active
                    ? 'text-[#008670] bg-[#008670]/5 font-semibold'
                    : 'text-[#222] font-medium hover:text-[#008670] hover:bg-gray-50'
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="my-3 border-t border-[#E2E8F0]" />

          {/* Utility links */}
          <Link
            to="/track-application"
            onClick={() => setSideMenuOpen(false)}
            className="block px-4 py-3 rounded-lg text-[15px] font-medium text-[#007D82] hover:bg-[#007D82]/5 transition-colors"
          >
            Track Application
          </Link>

          {isApplicant ? (
            <Link
              to="/applicant/dashboard"
              onClick={() => setSideMenuOpen(false)}
              className="block px-4 py-3 rounded-lg text-[15px] font-medium text-[#444] hover:bg-gray-50 transition-colors"
            >
              My Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              onClick={() => setSideMenuOpen(false)}
              className="block px-4 py-3 rounded-lg text-[15px] font-medium text-[#444] hover:bg-gray-50 transition-colors"
            >
              Applicant Login
            </Link>
          )}

          <Link
            to="/careers"
            onClick={() => setSideMenuOpen(false)}
            className="block mt-2 text-center px-4 py-3 bg-[#008670] hover:bg-[#006655] text-white text-[15px] font-semibold rounded-lg transition-colors"
          >
            View Opportunities
          </Link>
        </nav>
      </div>
    </>
  );
};
