import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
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
} from '../../data/syntheticData';

export interface UserSession {
  role: UserRole;
  name: string;
  email: string;
  avatarLetter: string;
  badgeTitle: string;
  id?: string;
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
  setAuthenticatedSession: (profile: { id: string; role: UserRole; full_name?: string; email?: string }) => void;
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
        return window.localStorage.getItem(key);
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
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && 'localStorage' in window) {
        window.localStorage.removeItem(key);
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

  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // Sync session with Supabase on mount
  useEffect(() => {
    let isMounted = true;

    const initSupabaseAuth = async () => {
      try {
        if (!isSupabaseConfigured) {
          if (isMounted) setAuthLoading(false);
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Supabase getSession warning:', error.message);
        }

        if (session?.user) {
          // Fetch authenticated role strictly from the database profiles table
          const { data: profile, error: profileErr } = await supabase
            .from('profiles')
            .select('id, role, full_name, email')
            .eq('id', session.user.id)
            .maybeSingle();

          if (profile && !profileErr && profile.role) {
            const role = profile.role.toLowerCase() as UserRole;
            const validRoles: UserRole[] = ['student', 'teacher', 'admin'];
            if (validRoles.includes(role)) {
              const displayName = profile.full_name || session.user.email?.split('@')[0] || 'Member';
              const badge =
                role === 'student'
                  ? 'Enrolled Student'
                  : role === 'teacher'
                  ? 'Faculty Mentor'
                  : 'Institute Administrator';

              if (isMounted) {
                setUserSession({
                  role,
                  name: displayName,
                  email: profile.email || session.user.email || '',
                  avatarLetter: (displayName[0] || 'U').toUpperCase(),
                  badgeTitle: badge,
                  id: profile.id
                });
              }
            }
          }
        }
      } catch (err) {
        console.error('Error initializing Supabase auth:', err);
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    initSupabaseAuth();

    // Listen to Supabase auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (event === 'SIGNED_OUT' || !currentSession) {
        setUserSession(DEFAULT_GUEST);
        safeStorage.removeItem('EduFlow_user_session');
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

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

  // Sync to safeStorage
  useEffect(() => {
    safeStorage.setItem('EduFlow_user_session', JSON.stringify(userSession));
  }, [userSession]);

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

  const setAuthenticatedSession = (profile: {
    id: string;
    role: UserRole;
    full_name?: string;
    email?: string;
  }) => {
    const role = profile.role.toLowerCase() as UserRole;
    const displayName = profile.full_name || profile.email?.split('@')[0] || 'Member';
    const badge =
      role === 'student'
        ? 'Enrolled Student'
        : role === 'teacher'
        ? 'Faculty Mentor'
        : 'Institute Administrator';

    const session: UserSession = {
      role,
      name: displayName,
      email: profile.email || '',
      avatarLetter: (displayName[0] || 'U').toUpperCase(),
      badgeTitle: badge,
      id: profile.id
    };

    setUserSession(session);
    safeStorage.setItem('EduFlow_user_session', JSON.stringify(session));
    showToast('Authenticated Successfully', `Welcome, ${displayName}. Logged in to ${badge}.`);
  };

  const loginAs = (role: UserRole, customName?: string, customEmail?: string) => {
    let session: UserSession;
    if (role === 'student') {
      session = {
        role: 'student',
        name: customName || 'Aditya Raj',
        email: customEmail || 'support@eduflow.demo',
        avatarLetter: 'A',
        badgeTitle: 'Class 10 Student'
      };
    } else if (role === 'teacher') {
      session = {
        role: 'teacher',
        name: customName || 'Prof. Rajesh Sharma',
        email: customEmail || 'support@eduflow.demo',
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
    showToast('Logged In Successfully', `Switched to ${session.badgeTitle} view.`);
  };

  const logout = async () => {
    try {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Error signing out of Supabase:', err);
    }
    setUserSession(DEFAULT_GUEST);
    safeStorage.removeItem('EduFlow_user_session');
    showToast('Logged Out', 'You have been signed out to guest view.', 'info');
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
        setAuthenticatedSession,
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
