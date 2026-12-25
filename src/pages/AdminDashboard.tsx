import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/Supabase';
import { DashboardSidebar, LiveSyncBadge } from '../components/common/DashboardSidebar';
import { AssessmentTrend, KpiCard } from '../components/common/DashboardVisuals';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Inbox,
  CreditCard,
  BarChart3,
  LogOut,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Menu,
  X,
  Phone,
  Mail,
  Filter,
  Sparkles,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { FACULTY_DATA, COURSES_DATA } from '../data/syntheticData';

type AdminProfileRecord = {
  id: string;
  full_name: string | null;
  role: string;
  phone: string | null;
  created_at: string | null;
};

type AdminClassRecord = {
  id: string;
  class_number: number | null;
  batch_name: string | null;
  teacher_id: string | null;
  created_at: string | null;
};

type AdminEnrollmentRecord = {
  id: string;
  student_id: string;
  class_id: string;
  enrolled_at: string | null;
};

type AdminAnnouncementRecord = {
  id: string;
  title: string;
  message: string;
  class_id: string | null;
  created_at: string;
};

type AdminEnquiryStatus = 'new' | 'contacted' | 'enrolled' | 'closed';

type AdminEnquiryRecord = {
  id: string;
  student_name: string;
  parent_name: string;
  target_class: string;
  phone: string;
  email: string | null;
  preferred_batch: string | null;
  message: string | null;
  status: AdminEnquiryStatus;
  created_at: string;
};

type FormFeedback = { type: 'success' | 'error'; message: string } | null;
type EnquiryFeedback = { id: string; type: 'success' | 'error'; message: string } | null;

const formatAdminDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'students'
  | 'faculty'
  | 'batches'
  | 'fee_audit'
  | 'analytics';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    userSession,
    isDemoSession,
    isSupabaseAuthenticated,
    logout,
    enquiries,
    updateEnquiryStatus,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState<string>('All');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [liveEnquiryFilter, setLiveEnquiryFilter] = useState<'all' | AdminEnquiryStatus>('all');
  const [liveEnquirySearch, setLiveEnquirySearch] = useState('');
  const [liveEnquiryFeedback, setLiveEnquiryFeedback] = useState<EnquiryFeedback>(null);
  const [updatingEnquiryId, setUpdatingEnquiryId] = useState<string | null>(null);

  // Add Student Modal State
  const [addStudentModalOpen, setAddStudentModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('Class 10');
  const [newStudentParent, setNewStudentParent] = useState('');
  const [newStudentPhone, setNewStudentPhone] = useState('');

  // Local student registry state
  const [registryStudents, setRegistryStudents] = useState([
    { id: 'ST-101', name: 'Aarav Gupta', grade: 'Class 10', batch: 'Batch Alpha', feeStatus: 'Paid', attendance: '96%' },
    { id: 'ST-102', name: 'Aditi Deshmukh', grade: 'Class 10', batch: 'Batch Alpha', feeStatus: 'Paid', attendance: '94%' },
    { id: 'ST-103', name: 'Aditya Raj', grade: 'Class 10', batch: 'Batch Alpha', feeStatus: 'Paid', attendance: '95%' },
    { id: 'ST-104', name: 'Ishan Mukherjee', grade: 'Class 9', batch: 'Batch Beta', feeStatus: 'Paid', attendance: '92%' },
    { id: 'ST-105', name: 'Divya Nambiar', grade: 'Class 8', batch: 'Batch Alpha', feeStatus: 'Pending Q3', attendance: '98%' },
    { id: 'ST-106', name: 'Kavya Pillai', grade: 'Class 7', batch: 'Batch Alpha', feeStatus: 'Paid', attendance: '90%' },
    { id: 'ST-107', name: 'Rohan Deshmukh', grade: 'Class 6', batch: 'Batch Foundation', feeStatus: 'Paid', attendance: '95%' }
  ]);

  const [liveProfiles, setLiveProfiles] = useState<AdminProfileRecord[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profilesError, setProfilesError] = useState(false);
  const [liveClasses, setLiveClasses] = useState<AdminClassRecord[]>([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classesError, setClassesError] = useState(false);
  const [liveEnrollments, setLiveEnrollments] = useState<AdminEnrollmentRecord[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [enrollmentsError, setEnrollmentsError] = useState(false);
  const [liveAnnouncements, setLiveAnnouncements] = useState<AdminAnnouncementRecord[]>([]);
  const [assessmentDates, setAssessmentDates] = useState<(string | null)[]>([]);
  const [trendLoading, setTrendLoading] = useState(false);
  const [trendError, setTrendError] = useState(false);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementsError, setAnnouncementsError] = useState(false);
  const [liveEnquiries, setLiveEnquiries] = useState<AdminEnquiryRecord[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquiriesError, setEnquiriesError] = useState(false);
  const [newBatchClassNumber, setNewBatchClassNumber] = useState('6');
  const [newBatchName, setNewBatchName] = useState('');
  const [newBatchTeacherId, setNewBatchTeacherId] = useState('');
  const [classSubmitting, setClassSubmitting] = useState(false);
  const [classFeedback, setClassFeedback] = useState<FormFeedback>(null);
  const [enrollmentStudentId, setEnrollmentStudentId] = useState('');
  const [enrollmentClassId, setEnrollmentClassId] = useState('');
  const [enrollmentSubmitting, setEnrollmentSubmitting] = useState(false);
  const [enrollmentFeedback, setEnrollmentFeedback] = useState<FormFeedback>(null);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [announcementClassId, setAnnouncementClassId] = useState('');
  const [announcementSubmitting, setAnnouncementSubmitting] = useState(false);
  const [announcementFeedback, setAnnouncementFeedback] = useState<FormFeedback>(null);

  const isAuthenticatedAdmin = isSupabaseAuthenticated && !isDemoSession;
  const displayAdminName = userSession.name.trim() || 'Admin';

  useEffect(() => {
    if (!isAuthenticatedAdmin) { setAssessmentDates([]); setTrendLoading(false); setTrendError(false); return; }
    let active = true;
    setAssessmentDates([]); setTrendLoading(true); setTrendError(false);
    void (async () => {
      try {
        const { data, error } = await supabase.from('assessments').select('test_date').order('test_date', { ascending: true });
        if (!active) return;
        if (error) setTrendError(true);
        else setAssessmentDates((data ?? []).map(row => row.test_date as string | null));
      } catch { if (active) setTrendError(true); }
      finally { if (active) setTrendLoading(false); }
    })();
    return () => { active = false; };
  }, [isAuthenticatedAdmin, userSession.email]);

  useEffect(() => {
    if (!isAuthenticatedAdmin) {
      setLiveProfiles([]);
      setProfilesLoading(false);
      setProfilesError(false);
      setLiveClasses([]);
      setClassesLoading(false);
      setClassesError(false);
      setLiveEnrollments([]);
      setEnrollmentsLoading(false);
      setEnrollmentsError(false);
      setLiveAnnouncements([]);
      setAnnouncementsLoading(false);
      setAnnouncementsError(false);
      setLiveEnquiries([]);
      setEnquiriesLoading(false);
      setEnquiriesError(false);
      return;
    }

    let active = true;
    setLiveProfiles([]);
    setProfilesLoading(true);
    setProfilesError(false);
    setLiveClasses([]);
    setClassesLoading(true);
    setClassesError(false);
    setLiveEnrollments([]);
    setEnrollmentsLoading(true);
    setEnrollmentsError(false);
    setLiveAnnouncements([]);
    setAnnouncementsLoading(true);
    setAnnouncementsError(false);
    setLiveEnquiries([]);
    setEnquiriesLoading(true);
    setEnquiriesError(false);

    const loadProfiles = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, role, phone, created_at')
          .order('created_at', { ascending: false });
        if (!active) return;
        if (error) setProfilesError(true);
        else setLiveProfiles((data ?? []) as AdminProfileRecord[]);
      } catch {
        if (active) setProfilesError(true);
      } finally {
        if (active) setProfilesLoading(false);
      }
    };

    const loadClasses = async () => {
      try {
        const { data, error } = await supabase
          .from('classes')
          .select('id, class_number, batch_name, teacher_id, created_at')
          .order('class_number', { ascending: true });
        if (!active) return;
        if (error) setClassesError(true);
        else setLiveClasses((data ?? []) as AdminClassRecord[]);
      } catch {
        if (active) setClassesError(true);
      } finally {
        if (active) setClassesLoading(false);
      }
    };

    const loadEnrollments = async () => {
      try {
        const { data, error } = await supabase
          .from('enrollments')
          .select('id, student_id, class_id, enrolled_at');
        if (!active) return;
        if (error) setEnrollmentsError(true);
        else setLiveEnrollments((data ?? []) as AdminEnrollmentRecord[]);
      } catch {
        if (active) setEnrollmentsError(true);
      } finally {
        if (active) setEnrollmentsLoading(false);
      }
    };

    const loadAnnouncements = async () => {
      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('id, title, message, class_id, created_at')
          .order('created_at', { ascending: false });
        if (!active) return;
        if (error) setAnnouncementsError(true);
        else setLiveAnnouncements((data ?? []) as AdminAnnouncementRecord[]);
      } catch {
        if (active) setAnnouncementsError(true);
      } finally {
        if (active) setAnnouncementsLoading(false);
      }
    };

    const loadEnquiries = async () => {
      try {
        const { data, error } = await supabase
          .from('enquiries')
          .select('id, student_name, parent_name, target_class, phone, email, preferred_batch, message, status, created_at')
          .order('created_at', { ascending: false });
        if (!active) return;
        if (error) setEnquiriesError(true);
        else setLiveEnquiries((data ?? []) as AdminEnquiryRecord[]);
      } catch {
        if (active) setEnquiriesError(true);
      } finally {
        if (active) setEnquiriesLoading(false);
      }
    };

    void Promise.all([loadProfiles(), loadClasses(), loadEnrollments(), loadAnnouncements(), loadEnquiries()]);

    return () => {
      active = false;
    };
  }, [isAuthenticatedAdmin, userSession.email]);

  const liveStudents = liveProfiles.filter((profile) => profile.role === 'student');
  const liveTeachers = liveProfiles.filter((profile) => profile.role === 'teacher');
  const getClassForEnrollment = (enrollment: AdminEnrollmentRecord) =>
    liveClasses.find((classRecord) => classRecord.id === enrollment.class_id);
  const getStudentEnrollment = (studentId: string) =>
    liveEnrollments.find((enrollment) => enrollment.student_id === studentId);
  const getTeacherClasses = (teacherId: string) =>
    liveClasses.filter((classRecord) => classRecord.teacher_id === teacherId);
  const getEnrolledCount = (classId: string) =>
    liveEnrollments.filter((enrollment) => enrollment.class_id === classId).length;

  const refreshLiveEnquiries = async (): Promise<boolean> => {
    setEnquiriesLoading(true);
    setEnquiriesError(false);
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('id, student_name, parent_name, target_class, phone, email, preferred_batch, message, status, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setLiveEnquiries((data ?? []) as AdminEnquiryRecord[]);
      return true;
    } catch {
      setEnquiriesError(true);
      return false;
    } finally {
      setEnquiriesLoading(false);
    }
  };

  const handleLiveEnquiryStatusChange = async (enquiry: AdminEnquiryRecord, nextStatus: AdminEnquiryStatus) => {
    if (!isAuthenticatedAdmin || enquiry.status === nextStatus) return;
    setUpdatingEnquiryId(enquiry.id);
    setLiveEnquiryFeedback(null);
    try {
      const { error } = await supabase
        .from('enquiries')
        .update({ status: nextStatus })
        .eq('id', enquiry.id);
      if (error) {
        setLiveEnquiryFeedback({ id: enquiry.id, type: 'error', message: 'Status could not be updated. Please try again.' });
        return;
      }
      setLiveEnquiries((current) => current.map((item) =>
        item.id === enquiry.id ? { ...item, status: nextStatus } : item
      ));
      setLiveEnquiryFeedback({ id: enquiry.id, type: 'success', message: 'Status updated.' });
    } catch {
      setLiveEnquiryFeedback({ id: enquiry.id, type: 'error', message: 'Status could not be updated. Please try again.' });
    } finally {
      setUpdatingEnquiryId(null);
    }
  };

  const refreshLiveClasses = async (): Promise<boolean> => {
    setClassesLoading(true);
    setClassesError(false);
    try {
      const { data, error } = await supabase
        .from('classes')
        .select('id, class_number, batch_name, teacher_id, created_at')
        .order('class_number', { ascending: true });
      if (error) throw error;
      setLiveClasses((data ?? []) as AdminClassRecord[]);
      return true;
    } catch {
      setClassesError(true);
      return false;
    } finally {
      setClassesLoading(false);
    }
  };

  const refreshLiveEnrollments = async (): Promise<boolean> => {
    setEnrollmentsLoading(true);
    setEnrollmentsError(false);
    try {
      const { data, error } = await supabase
        .from('enrollments')
        .select('id, student_id, class_id, enrolled_at');
      if (error) throw error;
      setLiveEnrollments((data ?? []) as AdminEnrollmentRecord[]);
      return true;
    } catch {
      setEnrollmentsError(true);
      return false;
    } finally {
      setEnrollmentsLoading(false);
    }
  };

  const refreshLiveAnnouncements = async (): Promise<boolean> => {
    setAnnouncementsLoading(true);
    setAnnouncementsError(false);
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('id, title, message, class_id, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setLiveAnnouncements((data ?? []) as AdminAnnouncementRecord[]);
      return true;
    } catch {
      setAnnouncementsError(true);
      return false;
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  const handleCreateBatch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedAdmin) return;
    const classNumber = Number(newBatchClassNumber);
    const batchName = newBatchName.trim();
    if (!Number.isInteger(classNumber) || classNumber < 6 || classNumber > 10) {
      setClassFeedback({ type: 'error', message: 'Choose a class from 6 to 10.' });
      return;
    }
    if (!batchName) {
      setClassFeedback({ type: 'error', message: 'Enter a batch name.' });
      return;
    }

    setClassSubmitting(true);
    setClassFeedback(null);
    try {
      const { error } = await supabase.from('classes').insert({
        class_number: classNumber,
        batch_name: batchName,
        teacher_id: newBatchTeacherId || null
      });
      if (error) {
        setClassFeedback({ type: 'error', message: 'The class batch could not be created.' });
        return;
      }

      setNewBatchName('');
      setNewBatchClassNumber('6');
      setNewBatchTeacherId('');
      const refreshed = await refreshLiveClasses();
      setClassFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Class batch created successfully.' : 'Class batch created, but the list could not be refreshed.'
      });
    } catch {
      setClassFeedback({ type: 'error', message: 'The class batch could not be created. Please try again.' });
    } finally {
      setClassSubmitting(false);
    }
  };

  const handleEnrollStudent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedAdmin) return;
    if (enrollmentsLoading || enrollmentsError) {
      setEnrollmentFeedback({ type: 'error', message: 'Enrollment records must load successfully before another enrollment can be added.' });
      return;
    }
    if (!enrollmentStudentId || !enrollmentClassId) {
      setEnrollmentFeedback({ type: 'error', message: 'Select both a student and a class batch.' });
      return;
    }
    if (liveEnrollments.some((enrollment) => enrollment.student_id === enrollmentStudentId && enrollment.class_id === enrollmentClassId)) {
      setEnrollmentFeedback({ type: 'error', message: 'This student is already enrolled in that batch.' });
      return;
    }

    setEnrollmentSubmitting(true);
    setEnrollmentFeedback(null);
    try {
      const { error } = await supabase.from('enrollments').insert({
        student_id: enrollmentStudentId,
        class_id: enrollmentClassId
      });
      if (error) {
        setEnrollmentFeedback({ type: 'error', message: 'The student could not be enrolled. Please check the selection and try again.' });
        return;
      }

      setEnrollmentStudentId('');
      setEnrollmentClassId('');
      const refreshed = await refreshLiveEnrollments();
      setEnrollmentFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Student enrolled successfully.' : 'Student enrolled, but the enrollment list could not be refreshed.'
      });
    } catch {
      setEnrollmentFeedback({ type: 'error', message: 'The student could not be enrolled. Please try again.' });
    } finally {
      setEnrollmentSubmitting(false);
    }
  };

  const handlePostAnnouncement = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedAdmin) return;
    const title = announcementTitle.trim();
    const message = announcementMessage.trim();
    if (!title || !message) {
      setAnnouncementFeedback({ type: 'error', message: 'Enter both a title and an announcement message.' });
      return;
    }

    setAnnouncementSubmitting(true);
    setAnnouncementFeedback(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setAnnouncementFeedback({ type: 'error', message: 'Your session could not be verified. Sign in again and retry.' });
        return;
      }

      const { error } = await supabase.from('announcements').insert({
        title,
        message,
        class_id: announcementClassId || null,
        created_by: user.id
      });
      if (error) {
        setAnnouncementFeedback({ type: 'error', message: 'The announcement could not be posted.' });
        return;
      }

      setAnnouncementTitle('');
      setAnnouncementMessage('');
      setAnnouncementClassId('');
      const refreshed = await refreshLiveAnnouncements();
      setAnnouncementFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Announcement posted successfully.' : 'Announcement posted, but the list could not be refreshed.'
      });
    } catch {
      setAnnouncementFeedback({ type: 'error', message: 'The announcement could not be posted. Please try again.' });
    } finally {
      setAnnouncementSubmitting(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Admin Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Admission Enquiries', icon: <Inbox className="w-4 h-4" /> },
    { id: 'students', label: 'Student Directory', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'faculty', label: 'Faculty & Mentors', icon: <Users className="w-4 h-4" /> },
    { id: 'batches', label: 'Batches & Courses', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'fee_audit', label: 'Fee Collections & Audit', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'analytics', label: 'Institute Statistics', icon: <BarChart3 className="w-4 h-4" /> }
  ];

  const filteredEnquiries = enquiries.filter((e) => {
    const matchesFilter = enquiryFilter === 'All' || e.status === enquiryFilter;
    const matchesSearch =
      e.studentName.toLowerCase().includes(enquirySearch.toLowerCase()) ||
      e.phone.includes(enquirySearch) ||
      e.id.toLowerCase().includes(enquirySearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });
  const filteredLiveEnquiries = liveEnquiries.filter((enquiry) => {
    const matchesFilter = liveEnquiryFilter === 'all' || enquiry.status === liveEnquiryFilter;
    const query = liveEnquirySearch.trim().toLowerCase();
    const matchesSearch = !query || [
      enquiry.student_name,
      enquiry.parent_name,
      enquiry.phone,
      enquiry.email ?? ''
    ].some((value) => value.toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  });

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const newEntry = {
      id: `ST-${Math.floor(100 + Math.random() * 900)}`,
      name: newStudentName.trim(),
      grade: newStudentClass,
      batch: 'Batch Alpha',
      feeStatus: 'Paid',
      attendance: '100%'
    };

    setRegistryStudents([newEntry, ...registryStudents]);
    setAddStudentModalOpen(false);
    setNewStudentName('');
    setNewStudentParent('');
    setNewStudentPhone('');
    showToast('Student Enrolled', `Registered ${newEntry.name} to ${newEntry.grade}`);
  };

  return (
    <div className="min-h-screen workspace-mesh flex flex-col">
      
      {/* Switcher Banner */}
      <div className="bg-slate-900 text-amber-300 px-4 py-2 text-xs flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>{isAuthenticatedAdmin ? `Admin Portal · ${displayAdminName} · Dean Office Oversight` : 'Admin Portal Demo · Dean Office Oversight · Session 2026–27'}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="hover:text-white underline text-[11px]">
            Switch Role
          </button>
          <span>·</span>
          <button onClick={() => navigate('/')} className="hover:text-white underline text-[11px]">
            Public Website
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        <DashboardSidebar items={navItems} active={activeTab} onSelect={setActiveTab} title="Admin workspace" name={displayAdminName} onLogout={() => { void logout(); navigate('/login'); }} />

        {/* Main Content Viewport */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          
          {/* Mobile Header Bar */}
          <div className="lg:hidden bg-white p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-700"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-sm font-bold font-serif text-slate-900">{isAuthenticatedAdmin ? `Admin Console · ${displayAdminName}` : 'Admin Console'}</span>
            </div>
            <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Dean Office
            </span>
          </div>

          {/* Breadcrumb Header */}
          <div className="bg-white/75 backdrop-blur-xl border-b border-indigo-100 px-6 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Administration / {navItems.find((n) => n.id === activeTab)?.label}</p>
              <h1 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <LiveSyncBadge live={isAuthenticatedAdmin} />
              {!isAuthenticatedAdmin && <button
                onClick={() => setAddStudentModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Enroll New Student</span>
              </button>}
              <button
                onClick={() => navigate('/enquiry')}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Public Admission Form
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">
            
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              isAuthenticatedAdmin ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Registered Students', value: profilesLoading ? 'Loading…' : profilesError ? 'Unavailable' : liveStudents.length },
                      { label: 'Registered Teachers', value: profilesLoading ? 'Loading…' : profilesError ? 'Unavailable' : liveTeachers.length },
                      { label: 'Active Batches', value: classesLoading ? 'Loading…' : classesError ? 'Unavailable' : liveClasses.length },
                      { label: 'Total Enrollments', value: enrollmentsLoading ? 'Loading…' : enrollmentsError ? 'Unavailable' : liveEnrollments.length }
                    ].map((metric, index) => <KpiCard key={metric.label} label={metric.label} value={metric.value} index={index} />)}
                  </div>

                  <AssessmentTrend dates={assessmentDates} loading={trendLoading} error={trendError} />

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                      <h3 className="text-sm font-bold font-serif text-slate-900">Recent Announcements</h3>
                      {announcementsLoading ? (
                        <p role="status" className="text-xs text-slate-500 loading-skeleton">Loading announcements…</p>
                      ) : announcementsError ? (
                        <p role="alert" className="text-xs text-rose-700">Announcements could not be loaded.</p>
                      ) : liveAnnouncements.length === 0 ? (
                        <p className="text-xs text-slate-500">No announcements posted yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {liveAnnouncements.slice(0, 4).map((announcement) => (
                            <article key={announcement.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                              <div className="flex items-center justify-between gap-3">
                                <h4 className="text-xs font-bold text-slate-900">{announcement.title}</h4>
                                <span className="text-[11px] text-slate-400 shrink-0">{formatAdminDate(announcement.created_at)}</span>
                              </div>
                              <p className="text-xs text-slate-600">{announcement.message}</p>
                              <p className="text-[11px] text-amber-700">{announcement.class_id ? 'Class Notice' : 'General'}</p>
                            </article>
                          ))}
                        </div>
                      )}
                      <form onSubmit={handlePostAnnouncement} className="border-t border-slate-200 pt-4 space-y-3">
                        <h4 className="text-xs font-semibold text-slate-800">Post Announcement</h4>
                        <input
                          type="text"
                          required
                          value={announcementTitle}
                          onChange={(event) => setAnnouncementTitle(event.target.value)}
                          placeholder="Announcement title"
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                          disabled={announcementSubmitting}
                        />
                        <textarea
                          required
                          rows={3}
                          value={announcementMessage}
                          onChange={(event) => setAnnouncementMessage(event.target.value)}
                          placeholder="Write the announcement"
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg resize-y"
                          disabled={announcementSubmitting}
                        />
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={announcementClassId}
                            onChange={(event) => setAnnouncementClassId(event.target.value)}
                            className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                            disabled={classesLoading || announcementSubmitting}
                          >
                            <option value="">All Classes (General)</option>
                            {liveClasses.map((classRecord) => (
                              <option key={classRecord.id} value={classRecord.id}>
                                {classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}
                              </option>
                            ))}
                          </select>
                          <button type="submit" disabled={announcementSubmitting} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">
                            {announcementSubmitting ? 'Posting…' : 'Post Announcement'}
                          </button>
                        </div>
                        {classesError && <p role="alert" className="text-[11px] text-amber-700">Class list could not be loaded; you can still post a general announcement.</p>}
                        {announcementFeedback && (
                          <p role={announcementFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${announcementFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>
                            {announcementFeedback.message}
                          </p>
                        )}
                      </form>
                    </section>

                    <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                      <h3 className="text-sm font-bold font-serif text-slate-900">Live Batch Summary</h3>
                      {classesLoading || enrollmentsLoading ? (
                        <p role="status" className="text-xs text-slate-500 loading-skeleton">Loading class batches…</p>
                      ) : classesError || enrollmentsError ? (
                        <p role="alert" className="text-xs text-rose-700">Batch information could not be loaded.</p>
                      ) : liveClasses.length === 0 ? (
                        <p className="text-xs text-slate-500">No class batches created yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {liveClasses.map((classRecord) => (
                            <div key={classRecord.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50 text-xs">
                              <span className="font-semibold text-slate-800">
                                {classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}
                              </span>
                              <span className="text-slate-500 shrink-0">{getEnrolledCount(classRecord.id)} enrolled</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-600">
                      <p>Admission enquiries</p>
                      {enquiriesLoading ? (
                        <p role="status" className="mt-1 font-semibold loading-skeleton">Loading…</p>
                      ) : enquiriesError ? (
                        <p role="alert" className="mt-1 font-semibold text-rose-700">Unavailable</p>
                      ) : (
                        <p className="mt-1 font-semibold text-slate-900">{liveEnquiries.length} total · {liveEnquiries.filter((enquiry) => enquiry.status === 'new').length} new</p>
                      )}
                    </div>
                    <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-600">Fee reporting: Not connected yet.</div>
                  </div>
                </div>
              ) : (
              <div className="space-y-6">
                
                {/* Executive KPI Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Total Enrolled Scholars</p>
                    <p className="text-3xl font-bold font-serif text-slate-900 tabular-nums">118</p>
                    <p className="text-[11px] text-slate-400">Across Classes 6 through 10</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Active Batches</p>
                    <p className="text-3xl font-bold font-serif text-slate-900 tabular-nums">5 Batches</p>
                    <p className="text-[11px] text-emerald-700 font-medium">100% capacity utilization</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Pending Enquiries</p>
                    <p className="text-3xl font-bold font-serif text-amber-600 tabular-nums">
                      {enquiries.filter((e) => e.status === 'New').length}
                    </p>
                    <p className="text-[11px] text-amber-800">Requires counseling follow-up</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Fee Collection Ratio</p>
                    <p className="text-3xl font-bold font-serif text-emerald-700 tabular-nums">96.2%</p>
                    <p className="text-[11px] text-slate-400">Term 1 & 2 fully settled</p>
                  </div>
                </div>

                {/* Two Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Recent Inquiries List */}
                  <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold font-serif text-slate-900">Recent Admission Requests</h3>
                      <button
                        onClick={() => setActiveTab('enquiries')}
                        className="text-xs text-amber-700 hover:text-amber-800 font-medium"
                      >
                        View All Enquiries
                      </button>
                    </div>

                    <div className="space-y-3">
                      {enquiries.slice(0, 4).map((enq) => (
                        <div
                          key={enq.id}
                          className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">{enq.studentName}</span>
                              <span className="text-[11px] text-amber-800 bg-amber-100/70 px-1.5 py-0.2 rounded font-medium">
                                {enq.targetClass}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Parent: {enq.parentName} · Phone: {enq.phone}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                                enq.status === 'New'
                                  ? 'bg-amber-100 text-amber-800'
                                  : enq.status === 'Enrolled'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {enq.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Batch Occupancy Breakdown */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                    <h3 className="text-sm font-bold font-serif text-slate-900">Batch Capacity Monitoring</h3>
                    
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between font-semibold text-slate-800 mb-1">
                          <span>Class 10 Batch Alpha (Board)</span>
                          <span>25 / 25 Full</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-rose-500 h-2 rounded-full" style={{ width: '100%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-semibold text-slate-800 mb-1">
                          <span>Class 9 Batch Beta (Pre-Board)</span>
                          <span>24 / 25 (1 seat left)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-amber-500 h-2 rounded-full" style={{ width: '96%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-semibold text-slate-800 mb-1">
                          <span>Class 8 Batch Alpha</span>
                          <span>23 / 25 (2 seats left)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '92%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-semibold text-slate-800 mb-1">
                          <span>Class 7 Batch Alpha</span>
                          <span>24 / 25 (1 seat left)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '96%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-semibold text-slate-800 mb-1">
                          <span>Class 6 Foundation</span>
                          <span>22 / 22 Full</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-rose-500 h-2 rounded-full" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
              )
            )}

            {/* 2. ENQUIRIES CRM */}
            {activeTab === 'enquiries' && (
              isAuthenticatedAdmin ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold font-serif text-slate-900">Admission Enquiries ({filteredLiveEnquiries.length})</h2>
                      <p className="text-xs text-slate-500">Website admission enquiries and counseling requests</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="search"
                          aria-label="Search admission enquiries"
                          placeholder="Search name, phone, or email…"
                          value={liveEnquirySearch}
                          onChange={(event) => setLiveEnquirySearch(event.target.value)}
                          className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                        />
                      </div>
                      <select
                        aria-label="Filter enquiries by status"
                        value={liveEnquiryFilter}
                        onChange={(event) => setLiveEnquiryFilter(event.target.value as 'all' | AdminEnquiryStatus)}
                        className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                      >
                        <option value="all">All statuses</option>
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="enrolled">Enrolled</option>
                        <option value="closed">Closed</option>
                      </select>
                      <button type="button" onClick={() => void refreshLiveEnquiries()} disabled={enquiriesLoading} className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg">
                        {enquiriesLoading ? 'Refreshing…' : 'Refresh'}
                      </button>
                    </div>
                  </div>

                  {enquiriesLoading ? (
                    <p role="status" className="py-8 text-center text-xs text-slate-500 loading-skeleton">Loading admission enquiries…</p>
                  ) : enquiriesError ? (
                    <div className="py-8 text-center space-y-3">
                      <p role="alert" className="text-xs text-rose-700">Admission enquiries could not be loaded.</p>
                      <button type="button" onClick={() => void refreshLiveEnquiries()} className="text-xs font-semibold text-slate-800 underline">Try again</button>
                    </div>
                  ) : filteredLiveEnquiries.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-500">{liveEnquiries.length ? 'No enquiries match your search or status filter.' : 'No admission enquiries found.'}</p>
                  ) : (
                    <div className="space-y-4">
                      {filteredLiveEnquiries.map((enquiry) => (
                        <article key={enquiry.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-bold text-sm text-slate-900">{enquiry.student_name}</h3>
                                <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">{enquiry.target_class}</span>
                              </div>
                              <p className="text-xs text-slate-600">Parent / Guardian: <strong>{enquiry.parent_name}</strong> · Phone: <strong>{enquiry.phone}</strong></p>
                              {enquiry.email && <p className="text-xs text-slate-600">Email: {enquiry.email}</p>}
                              {enquiry.preferred_batch && <p className="text-xs text-slate-600">Preferred Batch: {enquiry.preferred_batch}</p>}
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-500">
                              <span>Status</span>
                              <select
                                value={enquiry.status}
                                disabled={updatingEnquiryId === enquiry.id}
                                onChange={(event) => void handleLiveEnquiryStatusChange(enquiry, event.target.value as AdminEnquiryStatus)}
                                className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg disabled:opacity-50"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="enrolled">Enrolled</option>
                                <option value="closed">Closed</option>
                              </select>
                            </label>
                          </div>
                          {enquiry.message && <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-600 whitespace-pre-wrap"><strong className="text-slate-800">Message: </strong>{enquiry.message}</div>}
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                            <span>Submitted: {formatAdminDate(enquiry.created_at)}</span>
                            {updatingEnquiryId === enquiry.id && <span role="status">Updating status…</span>}
                            {liveEnquiryFeedback?.id === enquiry.id && <span role={liveEnquiryFeedback.type === 'error' ? 'alert' : 'status'} className={liveEnquiryFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}>{liveEnquiryFeedback.message}</span>}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">
                      Admission Inquiries CRM ({filteredEnquiries.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Live inbound enquiries from website and campus counseling desk
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search student or phone..."
                        value={enquirySearch}
                        onChange={(e) => setEnquirySearch(e.target.value)}
                        className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                      {['All', 'New', 'Contacted', 'Counseling Scheduled', 'Enrolled'].map((st) => (
                        <button
                          key={st}
                          onClick={() => setEnquiryFilter(st)}
                          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                            enquiryFilter === st
                              ? 'bg-white text-slate-900 shadow-sm font-semibold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-500">{enq.id}</span>
                            <span className="font-bold text-sm text-slate-900">{enq.studentName}</span>
                            <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                              {enq.targetClass}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">
                            Parent: <strong>{enq.parentName}</strong> · Phone: <strong>{enq.phone}</strong> · Email: {enq.email}
                          </p>
                        </div>

                        {/* Status Switcher Dropdown */}
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-500">Status:</label>
                          <select
                            value={enq.status}
                            onChange={(e) => updateEnquiryStatus(enq.id, e.target.value as any)}
                            className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-300 rounded-lg shadow-sm"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Counseling Scheduled">Counseling Scheduled</option>
                            <option value="Enrolled">Enrolled</option>
                          </select>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-600">
                        <strong className="text-slate-800">Inquiry Message: </strong>
                        {enq.message}
                      </div>

                      <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-1">
                        <span>Submitted At: {enq.submittedAt} · Preferred Batch: {enq.preferredBatch}</span>
                        {enq.notes && <span className="italic text-slate-600">Note: {enq.notes}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )
            )}

            {/* 3. STUDENTS DIRECTORY */}
            {activeTab === 'students' && (
              isAuthenticatedAdmin ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Student Directory</h2>
                    <p className="text-xs text-slate-500">Registered student profiles and class assignments</p>
                  </div>
                  <form onSubmit={handleEnrollStudent} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Enroll Student in Batch</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        required
                        value={enrollmentStudentId}
                        onChange={(event) => setEnrollmentStudentId(event.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                        disabled={profilesLoading || enrollmentSubmitting}
                      >
                        <option value="">Select student</option>
                        {liveStudents.map((student) => (
                          <option key={student.id} value={student.id}>{student.full_name || 'Unnamed student'}</option>
                        ))}
                      </select>
                      <select
                        required
                        value={enrollmentClassId}
                        onChange={(event) => setEnrollmentClassId(event.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                        disabled={classesLoading || enrollmentSubmitting}
                      >
                        <option value="">Select class batch</option>
                        {liveClasses.map((classRecord) => (
                          <option key={classRecord.id} value={classRecord.id}>
                            {classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" disabled={enrollmentSubmitting || profilesLoading || classesLoading || enrollmentsLoading || enrollmentsError || liveStudents.length === 0 || liveClasses.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">
                      {enrollmentSubmitting ? 'Enrolling…' : 'Enroll Student'}
                    </button>
                    {enrollmentsError && <p role="alert" className="text-[11px] text-rose-700">Enrollment records could not be checked, so a new enrollment cannot be submitted safely.</p>}
                    {enrollmentFeedback && (
                      <p role={enrollmentFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${enrollmentFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>
                        {enrollmentFeedback.message}
                      </p>
                    )}
                  </form>
                  {profilesLoading || enrollmentsLoading || classesLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading student records…</p>
                  ) : profilesError || enrollmentsError || classesError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Student records could not be loaded. Please try again later.</p>
                  ) : liveStudents.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No student profiles found.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="py-3 px-4">Profile ID</th>
                            <th className="py-3 px-4">Full Name</th>
                            <th className="py-3 px-4">Phone</th>
                            <th className="py-3 px-4">Enrolled Class / Batch</th>
                            <th className="py-3 px-4">Registered</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {liveStudents.map((student) => {
                            const enrollment = getStudentEnrollment(student.id);
                            const relatedClass = enrollment ? getClassForEnrollment(enrollment) : undefined;
                            return (
                              <tr key={student.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4 font-mono text-slate-600">{student.id}</td>
                                <td className="py-3 px-4 font-bold text-slate-900">{student.full_name || 'Unnamed student'}</td>
                                <td className="py-3 px-4 text-slate-600">{student.phone || '—'}</td>
                                <td className="py-3 px-4 text-slate-600">
                                  {relatedClass
                                    ? `${relatedClass.class_number != null ? `Class ${relatedClass.class_number}` : 'Class'} · ${relatedClass.batch_name || 'Unnamed batch'}`
                                    : 'Not enrolled'}
                                </td>
                                <td className="py-3 px-4 text-slate-600">{formatAdminDate(student.created_at)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Institutional Student Registry</h2>
                    <p className="text-xs text-slate-500">Official active roll lists across all batches</p>
                  </div>
                  <button
                    onClick={() => setAddStudentModalOpen(true)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 self-start"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Add Student</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Student ID</th>
                        <th className="py-3 px-4">Full Name</th>
                        <th className="py-3 px-4">Grade</th>
                        <th className="py-3 px-4">Batch Section</th>
                        <th className="py-3 px-4">Attendance</th>
                        <th className="py-3 px-4">Fee Clearance</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {registryStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono font-medium text-slate-700">{st.id}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{st.name}</td>
                          <td className="py-3 px-4 font-semibold text-slate-800">{st.grade}</td>
                          <td className="py-3 px-4 text-slate-600">{st.batch}</td>
                          <td className="py-3 px-4 font-semibold text-emerald-700 tabular-nums">{st.attendance}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                st.feeStatus === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {st.feeStatus}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => showToast('Student Record', `Loaded full academic profile for ${st.name}`)}
                              className="text-amber-700 hover:text-amber-800 font-medium"
                            >
                              View Dossier
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              )
            )}

            {/* 4. FACULTY */}
            {activeTab === 'faculty' && (
              isAuthenticatedAdmin ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Faculty Members & Teaching Loads</h2>
                    <p className="text-xs text-slate-500">Registered teacher profiles and assigned batches</p>
                  </div>
                  {profilesLoading || classesLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading teacher records…</p>
                  ) : profilesError || classesError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Teacher records could not be loaded. Please try again later.</p>
                  ) : liveTeachers.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No teacher profiles found.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {liveTeachers.map((teacher) => {
                        const assignedClasses = getTeacherClasses(teacher.id);
                        return (
                          <div key={teacher.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                            <h3 className="text-sm font-bold text-slate-900">{teacher.full_name || 'Unnamed teacher'}</h3>
                            <p className="text-xs text-slate-600">Phone: {teacher.phone || '—'}</p>
                            <p className="text-[11px] text-slate-500">
                              Assigned batches: {assignedClasses.length
                                ? assignedClasses.map((classRecord) => `${classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · ${classRecord.batch_name || 'Unnamed batch'}`).join(', ')
                                : 'No batches assigned'}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold font-serif text-slate-900">Faculty Members & Teaching Loads</h2>
                  <p className="text-xs text-slate-500">Senior mentor directory and subject allocation</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {FACULTY_DATA.map((fac) => (
                    <div
                      key={fac.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-amber-800">{fac.role}</span>
                        <h4 className="text-sm font-bold text-slate-900">{fac.name}</h4>
                        <p className="text-xs text-slate-600">{fac.subject}</p>
                        <p className="text-[11px] text-slate-500">{fac.qualification} · {fac.experience}</p>
                      </div>

                      <button
                        onClick={() => showToast('Schedule Loaded', `Weekly schedule for ${fac.name} opened.`)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded hover:bg-slate-100 shrink-0"
                      >
                        Timetable
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              )
            )}

            {/* 5. BATCHES */}
            {activeTab === 'batches' && (
              isAuthenticatedAdmin ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Academic Batches</h2>
                    <p className="text-xs text-slate-500">Live classes, assigned teachers, and enrollment counts</p>
                  </div>
                  <form onSubmit={handleCreateBatch} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Create Class Batch</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <select
                        value={newBatchClassNumber}
                        onChange={(event) => setNewBatchClassNumber(event.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                        disabled={classSubmitting}
                      >
                        {[6, 7, 8, 9, 10].map((classNumber) => <option key={classNumber} value={classNumber}>Class {classNumber}</option>)}
                      </select>
                      <input
                        type="text"
                        required
                        value={newBatchName}
                        onChange={(event) => setNewBatchName(event.target.value)}
                        placeholder="Batch name"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                        disabled={classSubmitting}
                      />
                      <select
                        value={newBatchTeacherId}
                        onChange={(event) => setNewBatchTeacherId(event.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                        disabled={profilesLoading || classSubmitting}
                      >
                        <option value="">Unassigned</option>
                        {liveTeachers.map((teacher) => (
                          <option key={teacher.id} value={teacher.id}>{teacher.full_name || 'Unnamed teacher'}</option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" disabled={classSubmitting} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">
                      {classSubmitting ? 'Creating…' : 'Create Batch'}
                    </button>
                    {profilesError && <p className="text-[11px] text-amber-700">Teacher list could not be loaded; you can still create an unassigned batch.</p>}
                    {classFeedback && (
                      <p role={classFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${classFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>
                        {classFeedback.message}
                      </p>
                    )}
                  </form>
                  {classesLoading || profilesLoading || enrollmentsLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading class batches…</p>
                  ) : classesError || profilesError || enrollmentsError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Class batch information could not be loaded. Please try again later.</p>
                  ) : liveClasses.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No class batches created yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {liveClasses.map((classRecord) => {
                        const teacher = liveProfiles.find((profile) => profile.id === classRecord.teacher_id && profile.role === 'teacher');
                        return (
                          <article key={classRecord.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-sm text-slate-900">
                                {classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}
                              </h3>
                              <p className="text-xs text-slate-600 mt-1">Teacher: {teacher?.full_name || 'Unassigned'}</p>
                            </div>
                            <span className="text-xs text-slate-500">{getEnrolledCount(classRecord.id)} enrolled students</span>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold font-serif text-slate-900">Academic Batches & Timing Setup</h2>
                  <p className="text-xs text-slate-500">Max limit strictly capped at 25 students per class</p>
                </div>

                <div className="space-y-4">
                  {COURSES_DATA.map((course) => (
                    <div
                      key={course.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{course.title}</span>
                          <span className="text-xs text-amber-800 font-medium">Cap: {course.batchSize}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{course.focusArea}</p>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          Timings: {course.batchTimings.join(' · ')}
                        </p>
                      </div>

                      <button
                        onClick={() => showToast('Batch Config', `Opening syllabus configuration for Class ${course.grade}`)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
                      >
                        Configure Batch
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              )
            )}

            {/* 6. FEE AUDIT */}
            {activeTab === 'fee_audit' && (
              isAuthenticatedAdmin ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-xs text-slate-600">This module is not yet connected to a live database table.</div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Fee Audit & Installment Ledger</h2>
                    <p className="text-xs text-slate-500">Academic session billing and collection audit</p>
                  </div>
                  <button
                    onClick={() => showToast('Export Complete', 'Audit ledger exported to CSV simulation.')}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Export Ledger (CSV)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="text-xs text-slate-500">Quarter 1 Collections</p>
                    <p className="text-xl font-bold font-serif text-emerald-700">100% Collected</p>
                    <p className="text-[11px] text-slate-400">All 118 scholars settled</p>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="text-xs text-slate-500">Quarter 2 Collections</p>
                    <p className="text-xl font-bold font-serif text-emerald-700">98.4% Collected</p>
                    <p className="text-[11px] text-slate-400">2 pending installment clearances</p>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="text-xs text-slate-500">Scholarships Awarded</p>
                    <p className="text-xl font-bold font-serif text-amber-700">28 Scholars</p>
                    <p className="text-[11px] text-slate-400">Merit diagnostic fee discounts</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  <p className="font-semibold text-slate-900">Financial Integrity Note:</p>
                  <p className="mt-1">
                    Official receipts are generated with cryptographic reference identifiers for parental tax and education reimbursement purposes.
                  </p>
                </div>
              </div>
              )
            )}

            {/* 7. ANALYTICS */}
            {activeTab === 'analytics' && (
              isAuthenticatedAdmin ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-xs text-slate-600">This module is not yet connected to a live database table.</div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold font-serif text-slate-900">Institute Performance Metrics</h2>
                  <p className="text-xs text-slate-500">Historical board results and talent examination tracking</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">Board Exam Marks Distribution (Class 10)</h3>
                    <div className="space-y-2 text-xs">
                      <div>
                        <div className="flex justify-between text-slate-700 mb-0.5">
                          <span>Above 95% Marks</span>
                          <span className="font-bold">34% of Cohort</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div className="bg-amber-500 h-2 rounded-full" style={{ width: '34%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-slate-700 mb-0.5">
                          <span>90% to 95% Marks</span>
                          <span className="font-bold">42% of Cohort</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '42%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-slate-700 mb-0.5">
                          <span>80% to 89% Marks</span>
                          <span className="font-bold">24% of Cohort</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div className="bg-sky-600 h-2 rounded-full" style={{ width: '24%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">Talent Search & Olympiad Roster</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      24 students from Classes 8, 9, and 10 cleared the preliminary stage of National Talent Search and Regional Mathematics Olympiads during the last session.
                    </p>
                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
                      <p>• Junior Science Olympiad Qualifiers: <strong className="text-slate-900">8 Students</strong></p>
                      <p>• State Talent Search Awardees: <strong className="text-slate-900">12 Students</strong></p>
                      <p>• International Mathematics Olympiad (IMO) Medalists: <strong className="text-slate-900">4 Students</strong></p>
                    </div>
                  </div>
                </div>
              </div>
              )
            )}

          </div>

        </main>

      </div>

      {/* Enroll Student Modal */}
      {addStudentModalOpen && !isAuthenticatedAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-slate-900">Enroll New Scholar</h3>
              <button onClick={() => setAddStudentModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maya Iyer"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Grade</label>
                  <select
                    value={newStudentClass}
                    onChange={(e) => setNewStudentClass(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="Class 6">Class 6</option>
                    <option value="Class 7">Class 7</option>
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Parent Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={newStudentPhone}
                    onChange={(e) => setNewStudentPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Parent / Guardian Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Venkat Iyer"
                  value={newStudentParent}
                  onChange={(e) => setNewStudentParent(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddStudentModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm"
                >
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 bg-white flex flex-col p-4 shadow-xl z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="font-bold font-serif text-slate-900">Admin Navigation</span>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium ${
                    activeTab === item.id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

    </div>
  );
};
