import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { NotificationToast } from './components/common/NotificationToast';
import { ErrorBoundary } from './components/common/ErrorBoundary';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CoursesPage } from './pages/CoursesPage';
import { EnquiryPage } from './pages/EnquiryPage';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {!isDashboard && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isDashboard && <Footer />}
      <NotificationToast />
    </div>
  );
};

const DashboardAuthUnavailable: React.FC<{ message?: string }> = ({ message }) => (
  <DashboardAuthUnavailableContent message={message} />
);

const DashboardAuthUnavailableContent: React.FC<{ message?: string }> = ({ message }) => {
  const { isSupabaseAuthenticated, logout } = useApp();

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
        <h1 className="text-2xl font-bold font-serif text-slate-900">Dashboard access unavailable</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {message ?? 'Dashboard access requires a verified GCC profile and role. This account could not be verified.'}
        </p>
        {isSupabaseAuthenticated && (
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-white bg-rose-700 hover:bg-rose-800 rounded-lg shadow-sm transition-colors"
          >
            Sign out
          </button>
        )}
        <a
          href="#/login"
          className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-colors"
        >
          Return to sign in
        </a>
        <a href="#/" className="block text-sm text-slate-600 hover:text-slate-900">Public website</a>
      </div>
    </div>
  );
};

const DashboardAccess: React.FC<{ children: React.ReactNode; requiredRole: 'student' | 'teacher' | 'admin' }> = ({ children, requiredRole }) => {
  const { authLoading, isDemoSession, isSupabaseAuthenticated, profileStatus, profileRole, authNotice, userSession } = useApp();

  if (authLoading) {
    return <DashboardAuthUnavailable message="Checking your sign-in status. Please wait." />;
  }

  if (import.meta.env.DEV && isDemoSession && !isSupabaseAuthenticated && userSession.role === requiredRole) {
    return <>{children}</>;
  }

  if (isSupabaseAuthenticated && profileStatus === 'verified' && profileRole === requiredRole) {
    return <>{children}</>;
  }

  return (
    <DashboardAuthUnavailable
      message={isSupabaseAuthenticated
        ? profileStatus === 'loading'
          ? 'Your GCC profile is being verified. Please wait.'
          : profileStatus === 'missing' || profileStatus === 'invalid' || profileStatus === 'error'
            ? authNotice ?? 'Your GCC profile could not be verified. Please contact the administrator or sign out.'
            : profileStatus === 'verified'
              ? 'Your verified profile does not have access to this dashboard.'
              : 'Dashboard access requires a verified GCC profile and role.'
        : 'Sign in with a GCC account. Dashboard access requires a verified profile and role.'}
    />
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/enquiry" element={<EnquiryPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/dashboard/student" element={<DashboardAccess requiredRole="student"><StudentDashboard /></DashboardAccess>} />
              <Route path="/dashboard/teacher" element={<DashboardAccess requiredRole="teacher"><TeacherDashboard /></DashboardAccess>} />
              <Route path="/dashboard/admin" element={<DashboardAccess requiredRole="admin"><AdminDashboard /></DashboardAccess>} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </AppLayout>
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
