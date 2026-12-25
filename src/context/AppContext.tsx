import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/Supabase';
import {
  UserRole,
  AdmissionEnquiry,
  AssignmentItem,
  NoticeItem,
  StudentProfile
} from '../types';
import {
  INITIAL_ENQUIRIES,
  DEMO_ASSIGNMENTS,
  DEMO_NOTICES,
  DEMO_STUDENT_PROFILE,
  TEACHER_STUDENTS_LIST
} from '../data/syntheticData';

export interface UserSession {
  role: UserRole;
  name: string;
  email: string;
  avatarLetter: string;
  badgeTitle: string;
}

interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface AppContextType {
  userSession: UserSession;
  authLoading: boolean;
  profileStatus: 'none' | 'loading' | 'verified' | 'missing' | 'invalid' | 'error';
  profileRole: Exclude<UserRole, 'guest'> | null;
  authError: string | null;
  authNotice: string | null;
  authEmail: string | null;
  isSupabaseAuthenticated: boolean;
  isDemoSession: boolean;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  loginAs: (role: UserRole, customName?: string, customEmail?: string) => void;
  logout: () => Promise<void>;
  enquiries: AdmissionEnquiry[];
  addEnquiry: (enquiry: Omit<AdmissionEnquiry, 'id' | 'submittedAt' | 'status'>) => string;
  updateEnquiryStatus: (id: string, status: AdmissionEnquiry['status'], notes?: string) => void;
  assignments: AssignmentItem[];
  submitAssignment: (id: string) => void;
  createAssignment: (newAsg: Omit<AssignmentItem, 'id' | 'assignedDate' | 'status'>) => void;
  notices: NoticeItem[];
  addNotice: (notice: Omit<NoticeItem, 'id' | 'date'>) => void;
  teacherAttendance: Record<string, 'Present' | 'Absent' | 'Late'>;
  toggleAttendance: (studentId: string) => void;
  markAllPresent: () => void;
  studentProfile: StudentProfile;
  toast: ToastMessage | null;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning') => void;
  clearToast: () => void;
}

const DEFAULT_GUEST: UserSession = {
  role: 'guest',
  name: 'Visitor',
  email: '',
  avatarLetter: 'V',
  badgeTitle: 'Public Portal'
};

const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window !== 'undefined' && 'localStorage' in window) {
        const current = window.localStorage.getItem(key);
        if (current !== null || !key.startsWith('EduFlow_')) return current;
        const legacyPrefix = ['guru', 'kripa'].join('');
        const previous = window.localStorage.getItem(`${legacyPrefix}_${key.slice('EduFlow_'.length)}`);
        if (previous !== null) window.localStorage.setItem(key, previous);
        return previous;
      }
    } catch {
      // Storage access blocked or restricted in sandboxed iframe
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && 'localStorage' in window) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Storage access blocked or restricted in sandboxed iframe
    }
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // User Session
  const [userSession, setUserSession] = useState<UserSession>(() => {
    // The localStorage role is only a development demo session, never production auth.
    if (!import.meta.env.DEV) {
      return DEFAULT_GUEST;
    }

    const saved = safeStorage.getItem('EduFlow_user_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_GUEST;
  });
  const [isDemoSession, setIsDemoSession] = useState(
    () => import.meta.env.DEV && userSession.role !== 'guest'
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profileStatus, setProfileStatus] = useState<AppContextType['profileStatus']>('none');
  const [profileRole, setProfileRole] = useState<Exclude<UserRole, 'guest'> | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const profileRequestId = useRef(0);
  const activeAuthUserId = useRef<string | null>(null);

  // Enquiries
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>(() => {
    const saved = safeStorage.getItem('EduFlow_enquiries');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_ENQUIRIES;
  });

  // Assignments
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() => {
    const saved = safeStorage.getItem('EduFlow_assignments');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEMO_ASSIGNMENTS;
  });

  // Notices
  const [notices, setNotices] = useState<NoticeItem[]>(() => {
    const saved = safeStorage.getItem('EduFlow_notices');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEMO_NOTICES;
  });

  // Teacher Attendance for today
  const [teacherAttendance, setTeacherAttendance] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>(() => {
    const initial: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    TEACHER_STUDENTS_LIST.forEach((s, idx) => {
      initial[s.id] = idx === 3 ? 'Absent' : idx === 7 ? 'Late' : 'Present';
    });
    return initial;
  });

  const [studentProfile] = useState<StudentProfile>(DEMO_STUDENT_PROFILE);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;

    const loadAuthenticatedUserProfile = (user: User, force = false) => {
      if (!force && activeAuthUserId.current === user.id) return;

      const requestId = ++profileRequestId.current;
      activeAuthUserId.current = user.id;
      setAuthUser(user);
      setIsDemoSession(false);
      setUserSession(DEFAULT_GUEST);
      setAuthError(null);
      setProfileRole(null);
      setProfileStatus('loading');
      setAuthLoading(true);
      setAuthNotice('Checking your GCC profile and role…');

      // Supabase auth callbacks should stay synchronous; defer the table request.
      setTimeout(() => {
        void (async () => {
          try {
            const { data, error } = await supabase
              .from('profiles')
              .select('id, role, full_name')
              .eq('id', user.id)
              .maybeSingle();

            if (!mounted || requestId !== profileRequestId.current || activeAuthUserId.current !== user.id) return;

            if (error) {
              setProfileStatus('error');
              setAuthNotice('We could not read your GCC profile. Please contact the administrator or sign out and try again.');
            } else if (!data) {
              setProfileStatus('missing');
              setAuthNotice('No GCC profile is linked to this account. Please contact the administrator or sign out.');
            } else if (data.id !== user.id) {
              setProfileStatus('invalid');
              setAuthNotice('Your GCC profile could not be verified. Please contact the administrator or sign out.');
            } else if (data.role !== 'student' && data.role !== 'teacher' && data.role !== 'admin') {
              setProfileStatus('invalid');
              setAuthNotice('Your GCC profile has an unsupported role. Please contact the administrator or sign out.');
            } else {
              const role = data.role;
              const name = typeof data.full_name === 'string' && data.full_name.trim()
                ? data.full_name.trim()
                : 'GCC User';
              const badgeTitle = role === 'student' ? 'Student' : role === 'teacher' ? 'Teacher' : 'Administrator';
              setProfileStatus('verified');
              setProfileRole(role);
              setUserSession({
                role,
                name,
                email: user.email ?? '',
                avatarLetter: name.charAt(0).toUpperCase(),
                badgeTitle
              });
              setAuthNotice(null);
            }
            setAuthLoading(false);
          } catch {
            if (!mounted || requestId !== profileRequestId.current || activeAuthUserId.current !== user.id) return;
            setProfileStatus('error');
            setProfileRole(null);
            setAuthNotice('We could not read your GCC profile. Please contact the administrator or sign out and try again.');
            setAuthLoading(false);
          }
        })();
      }, 0);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      authEventReceived = true;
      if (!mounted) return;

      if (session?.user) {
        loadAuthenticatedUserProfile(session.user, event === 'USER_UPDATED' || event === 'SIGNED_IN');
      } else {
        profileRequestId.current += 1;
        activeAuthUserId.current = null;
        setAuthUser(null);
        setProfileRole(null);
        setProfileStatus('none');
        if (event === 'SIGNED_OUT' || !import.meta.env.DEV) {
          setIsDemoSession(false);
          setUserSession(DEFAULT_GUEST);
        }
        if (event === 'SIGNED_OUT') {
          setAuthNotice(null);
          setAuthError(null);
        }
        setAuthLoading(false);
      }
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted || authEventReceived) return;
      if (error) {
        setAuthError('Secure sign-in could not be initialized. Please reload and try again.');
        setAuthLoading(false);
      } else if (data.session?.user) {
        loadAuthenticatedUserProfile(data.session.user);
      } else {
        activeAuthUserId.current = null;
        setAuthUser(null);
        setProfileRole(null);
        setProfileStatus('none');
        if (!import.meta.env.DEV) {
          setIsDemoSession(false);
          setUserSession(DEFAULT_GUEST);
        }
        setAuthLoading(false);
      }
    }).catch(() => {
      if (!mounted || authEventReceived) return;
      setAuthError('Secure sign-in could not be initialized. Please reload and try again.');
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      profileRequestId.current += 1;
      activeAuthUserId.current = null;
      subscription.unsubscribe();
    };
  }, []);

  // Sync to safeStorage
  useEffect(() => {
    safeStorage.setItem(
      'EduFlow_user_session',
      JSON.stringify(import.meta.env.DEV && isDemoSession ? userSession : DEFAULT_GUEST)
    );
  }, [userSession, isDemoSession]);

  useEffect(() => {
    safeStorage.setItem('EduFlow_enquiries', JSON.stringify(enquiries));
  }, [enquiries]);

  useEffect(() => {
    safeStorage.setItem('EduFlow_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    safeStorage.setItem('EduFlow_notices', JSON.stringify(notices));
  }, [notices]);

  const showToast = (title: string, message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now().toString();
    setToast({ id, title, message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4000);
  };

  const clearToast = () => setToast(null);

  const signInWithPassword = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    setAuthNotice(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error || !data.session || !data.user) {
        setAuthError('Unable to sign in. Check your email and password, then try again.');
        return false;
      }

      // The auth-state listener starts the profile verification request.
      // This fallback handles clients where the listener event arrives later.
      if (activeAuthUserId.current !== data.user.id) {
        activeAuthUserId.current = null;
        setAuthUser(data.user);
        setIsDemoSession(false);
        setUserSession(DEFAULT_GUEST);
        setProfileStatus('none');
        setAuthLoading(true);
      }
      return true;
    } catch {
      setAuthError('Unable to reach the sign-in service. Please try again.');
      return false;
    }
  };

  const loginAs = (role: UserRole, customName?: string, customEmail?: string) => {
    if (!import.meta.env.DEV) {
      setUserSession(DEFAULT_GUEST);
      setIsDemoSession(false);
      return;
    }

    if (authUser) {
      setAuthError('Sign out of the authenticated account before opening a demo preview.');
      return;
    }

    let session: UserSession;
    if (role === 'student') {
      session = {
        role: 'student',
        name: customName || 'Aditya Raj',
        email: customEmail || 'student@students.eduflow.demo',
        avatarLetter: 'A',
        badgeTitle: 'Class 10 Student'
      };
    } else if (role === 'teacher') {
      session = {
        role: 'teacher',
        name: customName || 'Prof. Rajesh Sharma',
        email: customEmail || 'teacher@faculty.eduflow.demo',
        avatarLetter: 'R',
        badgeTitle: 'Senior Mathematics Mentor'
      };
    } else if (role === 'admin') {
      session = {
        role: 'admin',
        name: customName || 'Administrator (Dean Office)',
        email: customEmail || 'support@eduflow.demo',
        avatarLetter: 'G',
        badgeTitle: 'Institute Dean'
      };
    } else {
      session = DEFAULT_GUEST;
    }

    setUserSession(session);
    setIsDemoSession(session.role !== 'guest');
    showToast('Logged In Successfully', `Switched to ${session.badgeTitle} view.`);
  };

  const logout = async () => {
    setAuthError(null);
    if (authUser) {
      try {
        const { error } = await supabase.auth.signOut();
        if (error) {
          setAuthError('Unable to sign out. Please try again.');
          return;
        }
      } catch {
        setAuthError('Unable to sign out. Please try again.');
        return;
      }
    }

    setAuthUser(null);
    profileRequestId.current += 1;
    activeAuthUserId.current = null;
    setProfileRole(null);
    setProfileStatus('none');
    setAuthLoading(false);
    setIsDemoSession(false);
    setUserSession(DEFAULT_GUEST);
    setAuthNotice(null);
    showToast('Logged Out', 'Returned to public visitor view.', 'info');
  };

  const addEnquiry = (data: Omit<AdmissionEnquiry, 'id' | 'submittedAt' | 'status'>): string => {
    const referenceId = `GKC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newEnquiry: AdmissionEnquiry = {
      ...data,
      id: referenceId,
      submittedAt: formattedDate,
      status: 'New'
    };

    setEnquiries((prev) => [newEnquiry, ...prev]);
    showToast('Enquiry Registered', `Reference: ${referenceId}. Our counselor will reach out shortly.`);
    return referenceId;
  };

  const updateEnquiryStatus = (id: string, status: AdmissionEnquiry['status'], notes?: string) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status, notes: notes !== undefined ? notes : e.notes } : e))
    );
    showToast('Enquiry Updated', `Status changed to ${status}`);
  };

  const submitAssignment = (id: string) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Submitted', score: 'Pending Evaluation' } : a))
    );
    showToast('Assignment Submitted', 'Work uploaded successfully for teacher review.');
  };

  const createAssignment = (newAsg: Omit<AssignmentItem, 'id' | 'assignedDate' | 'status'>) => {
    const now = new Date().toISOString().split('T')[0];
    const created: AssignmentItem = {
      ...newAsg,
      id: `asg-${Date.now()}`,
      assignedDate: now,
      status: 'Pending'
    };
    setAssignments((prev) => [created, ...prev]);
    showToast('Assignment Created', `Posted "${created.title}" to Class batch.`);
  };

  const addNotice = (notice: Omit<NoticeItem, 'id' | 'date'>) => {
    const now = new Date().toISOString().split('T')[0];
    const created: NoticeItem = {
      ...notice,
      id: `not-${Date.now()}`,
      date: now
    };
    setNotices((prev) => [created, ...prev]);
    showToast('Notice Published', `Broadcasted: "${created.title}"`);
  };

  const toggleAttendance = (studentId: string) => {
    setTeacherAttendance((prev) => {
      const current = prev[studentId] || 'Present';
      const next = current === 'Present' ? 'Absent' : current === 'Absent' ? 'Late' : 'Present';
      return { ...prev, [studentId]: next };
    });
  };

  const markAllPresent = () => {
    setTeacherAttendance((prev) => {
      const updated = { ...prev };
      TEACHER_STUDENTS_LIST.forEach((s) => {
        updated[s.id] = 'Present';
      });
      return updated;
    });
    showToast('Attendance Updated', 'All students marked Present for today.');
  };

  return (
    <AppContext.Provider
      value={{
        userSession,
        authLoading,
        profileStatus,
        profileRole,
        authError,
        authNotice,
        authEmail: authUser?.email ?? null,
        isSupabaseAuthenticated: authUser !== null,
        isDemoSession,
        signInWithPassword,
        loginAs,
        logout,
        enquiries,
        addEnquiry,
        updateEnquiryStatus,
        assignments,
        submitAssignment,
        createAssignment,
        notices,
        addNotice,
        teacherAttendance,
        toggleAttendance,
        markAllPresent,
        studentProfile,
        toast,
        showToast,
        clearToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
