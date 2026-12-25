import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Menu, X, ArrowRight, UserCircle, LogOut, GraduationCap } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { userSession, logout } = useApp();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Courses', path: '/courses' },
    { label: 'Admissions', path: '/enquiry' },
    { label: 'Portal Access', path: '/login' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <header className="sticky top-0 z-40 bg-white/75 backdrop-blur-md border-b border-indigo-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Zone 1: Single text element wordmark (strict Top Bar contract) */}
          <Link
            to="/"
            className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 hover:text-amber-700 transition-colors flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-serif text-lg font-bold shadow-sm">
              <GraduationCap size={20} />
            </span>
              <span className="tracking-tight">EduFlow <span className="hidden sm:inline text-sm font-medium text-slate-500">· EduFlow</span></span>
          </Link>

          {/* Zone 2: 4-6 clean text navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <button onClick={() => navigate('/', { state: { section: 'features' } })} className="hover:text-indigo-700">Features</button>
            <button onClick={() => navigate('/', { state: { section: 'courses' } })} className="hover:text-indigo-700">Programs</button>
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors py-1 ${
                  isActive(link.path)
                    ? 'text-slate-900 font-semibold border-b-2 border-amber-600'
                    : 'hover:text-slate-900'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {isDashboard && (
              <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                Active: {userSession.badgeTitle}
              </span>
            )}
          </nav>

          {/* Zone 3: 1-2 primary actions */}
          <div className="hidden md:flex items-center gap-3">
            {userSession.role !== 'guest' ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/dashboard/${userSession.role}`)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <UserCircle className="w-4 h-4 text-slate-600" />
                  <span>My Dashboard</span>
                </button>
                <button
                  onClick={logout}
                  title="Logout to Guest"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Portal Login
              </Link>
            )}

            <Link
              to="/enquiry"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 group"
            >
              <span>Enquire Now</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform text-amber-400" />
            </Link>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/enquiry"
              className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md"
            >
              Enquire
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <nav className="flex flex-col space-y-2">
            {['features', 'courses'].map(section => (
              <button key={section} onClick={() => { setMobileMenuOpen(false); navigate('/', { state: { section } }); }} className="text-left px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-indigo-50">
                {section === 'features' ? 'Features' : 'Programs'}
              </button>
            ))}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-amber-50 text-amber-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {userSession.role !== 'guest' ? (
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <div>
                  <p className="text-xs font-semibold text-slate-900">{userSession.name}</p>
                  <p className="text-[11px] text-slate-500">{userSession.badgeTitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(`/dashboard/${userSession.role}`);
                    }}
                    className="text-xs font-semibold px-2.5 py-1.5 bg-slate-900 text-white rounded"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2 text-center text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Sign In to Student / Faculty Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
