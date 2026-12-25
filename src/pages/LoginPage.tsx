import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Users,
  ShieldAlert,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  CheckCircle2,
  X,
  Sparkles
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    loginAs,
    authLoading,
    profileStatus,
    profileRole,
    authError,
    authNotice,
    isSupabaseAuthenticated,
    isDemoSession,
    signInWithPassword,
    logout
  } = useApp();

  useEffect(() => {
    if (
      !isSupabaseAuthenticated ||
      isDemoSession ||
      authLoading ||
      profileStatus !== 'verified' ||
      (profileRole !== 'student' && profileRole !== 'teacher' && profileRole !== 'admin')
    ) {
      return;
    }

    navigate(`/dashboard/${profileRole}`, { replace: true });
  }, [authLoading, isDemoSession, isSupabaseAuthenticated, navigate, profileRole, profileStatus]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authLoading || isSigningIn) return;

    setIsSigningIn(true);
    try {
      await signInWithPassword(email, password);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleQuickLogin = (role: UserRole) => {
    if (!import.meta.env.DEV || isSupabaseAuthenticated) return;

    loginAs(role);
    navigate(`/dashboard/${role}`);
  };

  const handleSendReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setResetSent(true);
  };

  return (
    <div className="auth-mesh px-4 py-10 sm:px-8 min-h-[calc(100vh-120px)] grid place-items-center">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 overflow-hidden rounded-3xl border border-white/80 bg-white/70 backdrop-blur-xl shadow-2xl shadow-indigo-200/50">
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="brand-mesh hidden lg:flex flex-col justify-between p-10 xl:p-14 text-white min-h-[640px]">
          <div className="flex items-center gap-3"><span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/20 border border-white/25"><GraduationCap size={24} /></span><span className="font-semibold tracking-wide">EduFlow</span></div>
          <div className="space-y-5"><p className="text-xs uppercase tracking-[.25em] text-indigo-100 font-bold">Education management</p><h1 className="text-4xl xl:text-5xl font-bold tracking-tight leading-tight">Your learning workspace, connected.</h1><p className="max-w-sm text-sm leading-relaxed text-indigo-100">One place for classes, teaching tools and institute administration.</p></div>
          <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-4 text-xs text-indigo-100">EduFlow Academy · Institutional portal</div>
        </motion.section>
      <div className="w-full max-w-xl mx-auto p-6 sm:p-10 space-y-6">
        
        {/* Institutional Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-slate-900 text-amber-400 items-center justify-center font-serif text-2xl font-bold mb-2 shadow-sm">
            <GraduationCap size={24} />
          </div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            EduFlow Institutional Portal
          </h1>
          <p className="text-xs text-slate-600">
            Access student study records, faculty tools, and administrative oversight.
          </p>
        </div>

        {import.meta.env.DEV && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
            <div className="leading-relaxed">
              <strong className="font-semibold">Development demo:</strong> Preview buttons use local synthetic data. The sign-in form uses Supabase Auth.
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          

        {/* Form */}
        {authError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{authError}</p>}
        {authNotice && (
          <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 space-y-2">
            <p>{authNotice}</p>
            {isSupabaseAuthenticated && <button type="button" onClick={() => void logout()} className="font-semibold underline">Sign out</button>}
          </div>
        )}
        <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotModalOpen(true);
                    setForgotEmail(email);
                    setResetSent(false);
                  }}
                  className="text-[11px] text-amber-700 hover:text-amber-800 font-medium"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Sign In CTA */}
            <div className="pt-2">
              <button
                type="submit" disabled={isSigningIn || authLoading} aria-busy={isSigningIn || authLoading}
                className="w-full py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>{isSigningIn ? 'Signing in…' : 'Sign in'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>

          </form>

          {import.meta.env.DEV && (
          <>
        {/* Quick Demo Access Buttons */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 text-center">
              One-click demo login · Development only
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleQuickLogin('student')}
                className="py-4 px-2 bg-indigo-50/70 backdrop-blur-md hover:bg-indigo-100 text-indigo-800 rounded-2xl border border-indigo-200 text-center font-semibold grid justify-items-center gap-2 shadow-sm"
              >
                <GraduationCap size={22} />
                Student View
              </motion.button>
              <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleQuickLogin('teacher')}
                className="py-4 px-2 bg-violet-50/70 backdrop-blur-md hover:bg-violet-100 text-violet-800 rounded-2xl border border-violet-200 text-center font-semibold grid justify-items-center gap-2 shadow-sm"
              >
                <Users size={22} />
                Teacher View
              </motion.button>
              <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="py-4 px-2 bg-sky-50/70 backdrop-blur-md hover:bg-sky-100 text-sky-800 rounded-2xl border border-sky-200 text-center font-semibold grid justify-items-center gap-2 shadow-sm"
              >
                <ShieldAlert size={22} />
                Admin View
              </motion.button>
            </div>
          </div>
          </>
        )}
        </div>

      </div>
      </div>

      {/* Forgot Password Interactive Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-slate-900">
                Reset Portal Access
              </h3>
              <button
                onClick={() => setForgotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetSent ? (
              <div className="space-y-4">
                <div className="p-3.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Password recovery unavailable
                  </p>
                  <p className="text-emerald-800">
                    Password recovery is not connected yet. No recovery message was sent. Please contact the institute administrator.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="w-full py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Close & Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendReset} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Password recovery is not connected yet. Contact the institute administrator for help.
                </p>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Registered Email / Mobile
                  </label>
                  <input
                    type="text"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter email or 10-digit mobile"
                    className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm"
                  >
                    Check recovery status
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
