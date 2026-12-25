import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserRole } from '../types';
import {
  GraduationCap,
  Users,
  ShieldAlert,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  Lock,
  UserCheck,
  UserPlus,
  KeyRound
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticatedSession, userSession, logout, showToast } = useApp();

  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // States
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Forgot password modal
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  // Check if routed with an error or prompt in location.state
  useEffect(() => {
    if (location.state && typeof location.state === 'object' && 'error' in location.state) {
      setErrorMessage(String(location.state.error));
    }
  }, [location.state]);

  const handleRoleChange = (role: 'student' | 'teacher' | 'admin') => {
    setSelectedRole(role);
    setErrorMessage(null);
    setSuccessMessage(null);
    // Teacher and Admin accounts cannot be created by public sign-up
    if (role !== 'student') {
      setAuthMode('signin');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Supabase is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment (.env).'
      );
      return;
    }

    setLoading(true);

    try {
      // 1. Authenticate with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password
      });

      if (authError || !authData.user) {
        setErrorMessage(
          authError?.message || 'Invalid email or password. Please verify your credentials.'
        );
        setLoading(false);
        return;
      }

      const authenticatedUser = authData.user;

      // 2. Fetch the user's role from the 'profiles' database table using authenticated user ID
      // NEVER trust the role selected in the frontend or allow users to self-assign their own role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, role, full_name, email')
        .eq('id', authenticatedUser.id)
        .maybeSingle();

      if (profileError) {
        console.error('Error querying profiles table:', profileError);
        await supabase.auth.signOut();
        setErrorMessage(
          `Database error querying user profile: ${profileError.message}. Please contact the administrator.`
        );
        setLoading(false);
        return;
      }

      if (!profile || !profile.role) {
        // Missing profile in database
        await supabase.auth.signOut();
        setErrorMessage(
          `Missing Profile: No profile record found in the 'profiles' table for user ID (${authenticatedUser.id}). Administrator provisioning is required.`
        );
        setLoading(false);
        return;
      }

      const dbRole = profile.role.toLowerCase();

      // 3. Strict Role Verification: Allow access only when the database role matches the selected login type
      if (dbRole !== selectedRole.toLowerCase()) {
        await supabase.auth.signOut();
        setErrorMessage(
          `Access Denied (Role Mismatch): Your account database role is "${profile.role}", which does not match the ${selectedRole.toUpperCase()} portal. Please switch to the ${profile.role.toUpperCase()} portal to log in.`
        );
        setLoading(false);
        return;
      }

      // 4. Authenticated & Role verified
      setAuthenticatedSession({
        id: profile.id,
        role: selectedRole,
        full_name: profile.full_name || authenticatedUser.email?.split('@')[0],
        email: profile.email || authenticatedUser.email || ''
      });

      navigate(`/dashboard/${selectedRole}`);
    } catch (err: any) {
      console.error('Unexpected login exception:', err);
      setErrorMessage(err.message || 'An unexpected error occurred during sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Please provide an email and password.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Supabase is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment (.env).'
      );
      return;
    }

    setLoading(true);

    try {
      // Students can register with real email/password
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: {
            full_name: fullName.trim() || cleanEmail.split('@')[0],
            role: 'student'
          }
        }
      });

      if (signUpError) {
        setErrorMessage(signUpError.message);
        setLoading(false);
        return;
      }

      if (signUpData.user) {
        // Attempt to insert profile record into 'profiles' table if not auto-created by database trigger
        const { error: profileInsertError } = await supabase.from('profiles').upsert([
          {
            id: signUpData.user.id,
            role: 'student',
            full_name: fullName.trim() || cleanEmail.split('@')[0],
            email: cleanEmail
          }
        ], { onConflict: 'id' });

        if (profileInsertError) {
          console.warn('Profile upsert note (may be managed by Supabase DB trigger):', profileInsertError.message);
        }

        // If email confirmation is enabled, user session won't be returned immediately
        if (!signUpData.session) {
          setSuccessMessage(
            'Student account created! A confirmation email has been dispatched. Please verify your email before signing in.'
          );
          setAuthMode('signin');
        } else {
          // Immediately signed in
          setAuthenticatedSession({
            id: signUpData.user.id,
            role: 'student',
            full_name: fullName.trim() || cleanEmail.split('@')[0],
            email: cleanEmail
          });
          navigate('/dashboard/student');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to complete registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);

    const cleanEmail = forgotEmail.trim();
    if (!cleanEmail) {
      setForgotError('Please enter your registered email address.');
      return;
    }

    if (!isSupabaseConfigured) {
      setForgotError('Supabase is not configured. Please check environment variables.');
      return;
    }

    setForgotLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: window.location.origin + '/#/login'
      });

      if (error) {
        setForgotError(error.message);
      } else {
        setForgotSuccess(true);
      }
    } catch (err: any) {
      setForgotError(err.message || 'Error requesting password reset.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center justify-center min-h-[calc(100vh-160px)]">
      <div className="w-full max-w-md space-y-6">
        
        {/* Institutional Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-slate-900 text-amber-400 items-center justify-center font-serif text-2xl font-bold mb-2 shadow-sm">
            ✦
          </div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            EduFlow Institutional Portal
          </h1>
          <p className="text-xs text-slate-600">
            Secure Supabase Authentication for Students, Faculty, and Administration.
          </p>
        </div>

        {/* Supabase Connection Status Badge */}
        {!isSupabaseConfigured && (
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
            <div className="leading-relaxed">
              <strong className="font-semibold">Supabase Setup Notice:</strong> Add your real project credentials (<code className="font-mono text-[11px] bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="font-mono text-[11px] bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code>) to environment variables to connect.
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          
          {/* Active Session Notice if already logged in */}
          {userSession.role !== 'guest' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-700">
                  Currently signed in as <strong>{userSession.name}</strong> ({userSession.badgeTitle})
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline"
              >
                Sign Out
              </button>
            </div>
          )}

          {/* Role Segmented Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700">
                Select Portal Access Level
              </label>
              <span className="text-[11px] text-slate-600 font-medium">
                Verified via DB Profile
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleChange('student')}
                disabled={loading}
                className={`py-2 px-2 text-xs font-semibold rounded-lg flex flex-col items-center gap-1.5 transition-all ${
                  selectedRole === 'student'
                    ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900 ring-offset-1'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>Student</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('teacher')}
                disabled={loading}
                className={`py-2 px-2 text-xs font-semibold rounded-lg flex flex-col items-center gap-1.5 transition-all ${
                  selectedRole === 'teacher'
                    ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900 ring-offset-1'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Users className="w-4 h-4 text-amber-400" />
                <span>Teacher</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('admin')}
                disabled={loading}
                className={`py-2 px-2 text-xs font-semibold rounded-lg flex flex-col items-center gap-1.5 transition-all ${
                  selectedRole === 'admin'
                    ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900 ring-offset-1'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Student Signup / Signin Toggle (Students only; Teacher & Admin must be provisioned securely) */}
          {selectedRole === 'student' ? (
            <div className="flex border-b border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`flex-1 py-2 text-center border-b-2 transition-colors ${
                  authMode === 'signin'
                    ? 'border-amber-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-700'
                }`}
              >
                Student Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`flex-1 py-2 text-center border-b-2 transition-colors ${
                  authMode === 'signup'
                    ? 'border-amber-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-700'
                }`}
              >
                Register Student
              </button>
            </div>
          ) : (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start gap-2">
              <Lock className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
              <div>
                <strong className="font-semibold text-slate-800">
                  {selectedRole === 'teacher' ? 'Faculty Provisioning:' : 'Dean Administration:'}
                </strong>{' '}
                {selectedRole === 'teacher'
                  ? 'Teacher accounts are securely provisioned by an authorized administrator. Public signup is disabled.'
                  : 'Administrative access requires security clearance. Admin accounts cannot be created via public registration.'}
              </div>
            </div>
          )}

          {/* Error Message Box */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
              <div className="leading-relaxed break-words">{errorMessage}</div>
            </div>
          )}

          {/* Success Message Box */}
          {successMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div className="leading-relaxed break-words">{successMessage}</div>
            </div>
          )}

          {/* Authentication Form */}
          <form
            onSubmit={authMode === 'signin' ? handleSignIn : handleStudentSignUp}
            className="space-y-4"
          >
            {/* Student Name (Sign Up only) */}
            {authMode === 'signup' && selectedRole === 'student' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Student Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aditya Raj"
                  disabled={loading}
                  className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-slate-50"
                />
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  selectedRole === 'student'
                    ? 'student@example.com'
                    : selectedRole === 'teacher'
                    ? 'support@eduflow.demo'
                    : 'support@eduflow.demo'
                }
                disabled={loading}
                className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-slate-50"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                {authMode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotModalOpen(true);
                      setForgotEmail(email);
                      setForgotSuccess(false);
                      setForgotError(null);
                    }}
                    className="text-[11px] text-amber-700 hover:text-amber-800 font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  minLength={6}
                  className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 pr-10 disabled:bg-slate-50"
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

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                    <span>
                      {authMode === 'signin'
                        ? 'Verifying Credentials...'
                        : 'Creating Student Account...'}
                    </span>
                  </>
                ) : (
                  <>
                    {authMode === 'signin' ? (
                      <>
                        <span>Sign In to {selectedRole.toUpperCase()} Dashboard</span>
                        <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                        <span>Register Student Account</span>
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Security & Role Verification Policy Note */}
          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1 text-center">
            <p className="flex items-center justify-center gap-1.5 font-medium text-slate-600">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>Role-Based Access Control (RBAC) Enforced</span>
            </p>
            <p>
              Your authenticated user ID will query the database <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">profiles</code> table. Access is restricted to matching roles.
            </p>
          </div>

        </div>

      </div>

      {/* Forgot Password Supabase Interactive Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-slate-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-600" />
                <span>Reset Supabase Password</span>
              </h3>
              <button
                onClick={() => setForgotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {forgotSuccess ? (
              <div className="space-y-4">
                <div className="p-3.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Reset Email Dispatched
                  </p>
                  <p className="text-emerald-800">
                    Supabase has sent password recovery instructions to <strong>{forgotEmail}</strong>. Please check your inbox and spam folder.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="w-full py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Close & Back to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Enter your registered institutional email address. Supabase Auth will send a secure password reset link.
                </p>

                {forgotError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                    <div>{forgotError}</div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Registered Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    disabled={forgotLoading}
                    className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:bg-slate-50"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    disabled={forgotLoading}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 rounded-lg shadow-sm flex items-center gap-1.5"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <span>Send Reset Link</span>
                    )}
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
