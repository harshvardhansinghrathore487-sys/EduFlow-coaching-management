import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/Supabase';
import { DashboardSidebar, LiveSyncBadge } from '../components/common/DashboardSidebar';
import {
  LayoutDashboard,
  GraduationCap,
  CalendarCheck,
  FileCheck,
  Bell,
  BookOpen,
  FolderDown,
  BarChart3,
  Calendar,
  CreditCard,
  User,
  LogOut,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload,
  ArrowRight,
  Menu,
  X,
  FileText
} from 'lucide-react';
import {
  DEMO_ATTENDANCE_HISTORY,
  DEMO_UPCOMING_TESTS,
  DEMO_TEST_RESULTS,
  DEMO_STUDY_MATERIALS,
  DEMO_TIMETABLE,
  DEMO_FEE_RECORDS,
  COURSES_DATA
} from '../data/syntheticData';

type StudentTab =
  | 'overview'
  | 'class_details'
  | 'attendance'
  | 'tests'
  | 'notices'
  | 'assignments'
  | 'materials'
  | 'marks'
  | 'timetable'
  | 'fee_status'
  | 'profile';

type DashboardAnnouncement = {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  important: boolean;
};

type DashboardMaterial = {
  id: string;
  class_id: string | null;
  title: string;
  description: string | null;
  file_url: string | null;
  created_at: string;
};

type RelatedClass = {
  id: string;
  class_number: number | null;
  batch_name: string | null;
};

type DashboardEnrollment = {
  id: string;
  classNumber: number | null;
  batchName: string | null;
  enrolledAt: string | null;
};

type DashboardAttendance = {
  id: string;
  attendanceDate: string | null;
  status: string;
  classNumber: number | null;
  batchName: string | null;
};

type RelatedAssessment = {
  id: string;
  title: string | null;
  subject: string | null;
  test_date: string | null;
  max_marks: number | null;
};

type DashboardAssessment = {
  id: string;
  title: string;
  subject: string | null;
  testDate: string | null;
  maxMarks: number | null;
  classNumber: number | null;
  batchName: string | null;
  instructions: string | null;
  materialUrl: string | null;
};

type DashboardMark = {
  id: string;
  assessmentId: string;
  title: string | null;
  subject: string | null;
  testDate: string | null;
  marksObtained: number | null;
  maxMarks: number | null;
};

const firstRelation = <T,>(value: T | T[] | null | undefined): T | null =>
  Array.isArray(value) ? value[0] ?? null : value ?? null;

const formatAnnouncementDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const isSafeMaterialUrl = (value: string | null | undefined): value is string =>
  typeof value === 'string' && (value.startsWith('http://') || value.startsWith('https://'));

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    userSession,
    isDemoSession,
    isSupabaseAuthenticated,
    logout,
    studentProfile,
    assignments,
    submitAssignment,
    notices,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [submitModalAsgId, setSubmitModalAsgId] = useState<string | null>(null);
  const [liveAnnouncements, setLiveAnnouncements] = useState<DashboardAnnouncement[]>([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementsError, setAnnouncementsError] = useState(false);
  const [liveMaterials, setLiveMaterials] = useState<DashboardMaterial[]>([]);
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [materialsError, setMaterialsError] = useState(false);
  const [liveEnrollments, setLiveEnrollments] = useState<DashboardEnrollment[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [enrollmentsError, setEnrollmentsError] = useState(false);
  const [liveAttendance, setLiveAttendance] = useState<DashboardAttendance[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState(false);
  const [liveAssessments, setLiveAssessments] = useState<DashboardAssessment[]>([]);
  const [assessmentsLoading, setAssessmentsLoading] = useState(false);
  const [assessmentsError, setAssessmentsError] = useState(false);
  const [liveMarks, setLiveMarks] = useState<DashboardMark[]>([]);
  const [marksLoading, setMarksLoading] = useState(false);
  const [marksError, setMarksError] = useState(false);

  const isAuthenticatedStudent = isSupabaseAuthenticated && !isDemoSession;
  const primaryEnrollment = liveEnrollments[0];
  const displayedNotices = isAuthenticatedStudent ? liveAnnouncements : notices;
  const displayStudentName = isAuthenticatedStudent
    ? userSession.name.trim() || 'Student'
    : studentProfile.name;
  const displayStudentEmail = isAuthenticatedStudent ? userSession.email || '—' : '—';
  const displayEnrolledClass = isAuthenticatedStudent
    ? !enrollmentsLoading && !enrollmentsError && primaryEnrollment?.classNumber != null
      ? `Class ${primaryEnrollment.classNumber}`
      : 'Not assigned'
    : studentProfile.enrolledClass;
  const displaySection = isAuthenticatedStudent
    ? !enrollmentsLoading && !enrollmentsError && primaryEnrollment?.batchName
      ? primaryEnrollment.batchName
      : 'Not assigned'
    : studentProfile.section;
  const displayRollNumber = isAuthenticatedStudent ? '—' : studentProfile.rollNumber;
  const displayBatchTime = isAuthenticatedStudent ? 'Not assigned' : studentProfile.batchTime;
  const presentAttendanceCount = liveAttendance.filter((row) => row.status.trim().toLowerCase() === 'present').length;
  const displayAttendanceRate = isAuthenticatedStudent
    ? liveAttendance.length > 0
      ? `${Math.round((presentAttendanceCount / liveAttendance.length) * 100)}%`
      : '—'
    : `${studentProfile.attendanceRate}%`;

  useEffect(() => {
    if (!isAuthenticatedStudent) {
      setLiveAnnouncements([]);
      setAnnouncementsLoading(false);
      setAnnouncementsError(false);
      return;
    }

    let active = true;
    setLiveAnnouncements([]);
    setAnnouncementsLoading(true);
    setAnnouncementsError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('id, title, message, class_id, created_at')
          .order('created_at', { ascending: false });

        if (!active) return;
        if (error) {
          setAnnouncementsError(true);
          setAnnouncementsLoading(false);
          return;
        }

        setLiveAnnouncements((data ?? []).map((announcement) => ({
          id: announcement.id,
          title: announcement.title,
          content: announcement.message,
          category: announcement.class_id ? 'Class Notice' : 'General',
          date: formatAnnouncementDate(announcement.created_at),
          important: false
        })));
        setAnnouncementsLoading(false);
      } catch {
        if (!active) return;
        setAnnouncementsError(true);
        setAnnouncementsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedStudent, userSession.email]);

  useEffect(() => {
    if (!isAuthenticatedStudent) {
      setLiveAttendance([]);
      setAttendanceLoading(false);
      setAttendanceError(false);
      return;
    }

    let active = true;
    setLiveAttendance([]);
    setAttendanceLoading(true);
    setAttendanceError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('attendance')
          .select('id, class_id, attendance_date, status, created_at, classes ( class_number, batch_name )')
          .order('attendance_date', { ascending: false });

        if (!active) return;
        if (error) {
          setAttendanceError(true);
          setAttendanceLoading(false);
          return;
        }

        const rows = (data ?? []) as unknown as Array<{
          id: string;
          attendance_date: string | null;
          status: string | null;
          classes: RelatedClass | RelatedClass[] | null;
        }>;
        setLiveAttendance(rows.map((row) => {
          const relatedClass = firstRelation(row.classes);
          return {
            id: row.id,
            attendanceDate: row.attendance_date,
            status: row.status ?? 'Unknown',
            classNumber: relatedClass?.class_number ?? null,
            batchName: relatedClass?.batch_name ?? null
          };
        }));
        setAttendanceLoading(false);
      } catch {
        if (!active) return;
        setAttendanceError(true);
        setAttendanceLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedStudent, userSession.email]);

  useEffect(() => {
    if (!isAuthenticatedStudent) {
      setLiveAssessments([]);
      setAssessmentsLoading(false);
      setAssessmentsError(false);
      return;
    }

    let active = true;
    setLiveAssessments([]);
    setAssessmentsLoading(true);
    setAssessmentsError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('assessments')
          .select('id, class_id, title, subject, test_date, max_marks, instructions, material_url, created_at, classes ( class_number, batch_name )')
          .order('test_date', { ascending: true });

        if (!active) return;
        if (error) {
          setAssessmentsError(true);
          setAssessmentsLoading(false);
          return;
        }

        const rows = (data ?? []) as unknown as Array<{
          id: string;
          title: string | null;
          subject: string | null;
          test_date: string | null;
          max_marks: number | null;
          instructions: string | null;
          material_url: string | null;
          classes: RelatedClass | RelatedClass[] | null;
        }>;
        setLiveAssessments(rows.map((row) => {
          const relatedClass = firstRelation(row.classes);
          return {
            id: row.id,
            title: row.title ?? 'Untitled assessment',
            subject: row.subject,
            testDate: row.test_date,
            maxMarks: row.max_marks,
            classNumber: relatedClass?.class_number ?? null,
            batchName: relatedClass?.batch_name ?? null,
            instructions: row.instructions,
            materialUrl: row.material_url
          };
        }));
        setAssessmentsLoading(false);
      } catch {
        if (!active) return;
        setAssessmentsError(true);
        setAssessmentsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedStudent, userSession.email]);

  useEffect(() => {
    if (!isAuthenticatedStudent) {
      setLiveMarks([]);
      setMarksLoading(false);
      setMarksError(false);
      return;
    }

    let active = true;
    setLiveMarks([]);
    setMarksLoading(true);
    setMarksError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('marks')
          .select('id, assessment_id, marks_obtained, created_at, assessments ( id, title, subject, test_date, max_marks )')
          .order('created_at', { ascending: false });

        if (!active) return;
        if (error) {
          setMarksError(true);
          setMarksLoading(false);
          return;
        }

        const rows = (data ?? []) as unknown as Array<{
          id: string;
          assessment_id: string;
          marks_obtained: number | null;
          assessments: RelatedAssessment | RelatedAssessment[] | null;
        }>;
        setLiveMarks(rows.map((row) => {
          const assessment = firstRelation(row.assessments);
          return {
            id: row.id,
            assessmentId: row.assessment_id,
            title: assessment?.title ?? null,
            subject: assessment?.subject ?? null,
            testDate: assessment?.test_date ?? null,
            marksObtained: row.marks_obtained,
            maxMarks: assessment?.max_marks ?? null
          };
        }));
        setMarksLoading(false);
      } catch {
        if (!active) return;
        setMarksError(true);
        setMarksLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedStudent, userSession.email]);

  useEffect(() => {
    if (!isAuthenticatedStudent) {
      setLiveEnrollments([]);
      setEnrollmentsLoading(false);
      setEnrollmentsError(false);
      return;
    }

    let active = true;
    setLiveEnrollments([]);
    setEnrollmentsLoading(true);
    setEnrollmentsError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('enrollments')
          .select('id, class_id, enrolled_at, classes ( id, class_number, batch_name )')
          .order('enrolled_at', { ascending: false });

        if (!active) return;
        if (error) {
          setEnrollmentsError(true);
          setEnrollmentsLoading(false);
          return;
        }

        const enrollmentRows = (data ?? []) as Array<{
          id: string;
          class_id: string | null;
          enrolled_at: string | null;
          classes: RelatedClass | RelatedClass[] | null;
        }>;
        setLiveEnrollments(enrollmentRows.map((enrollment) => {
          const relatedClass = Array.isArray(enrollment.classes)
            ? enrollment.classes[0] ?? null
            : enrollment.classes;

          return {
            id: enrollment.id,
            classNumber: relatedClass?.class_number ?? null,
            batchName: relatedClass?.batch_name ?? null,
            enrolledAt: enrollment.enrolled_at
          };
        }));
        setEnrollmentsLoading(false);
      } catch {
        if (!active) return;
        setEnrollmentsError(true);
        setEnrollmentsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedStudent, userSession.email]);

  useEffect(() => {
    if (!isAuthenticatedStudent) {
      setLiveMaterials([]);
      setMaterialsLoading(false);
      setMaterialsError(false);
      return;
    }

    let active = true;
    setLiveMaterials([]);
    setMaterialsLoading(true);
    setMaterialsError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('study_materials')
          .select('id, class_id, title, description, file_url, created_at')
          .order('created_at', { ascending: false });

        if (!active) return;
        if (error) {
          setMaterialsError(true);
          setMaterialsLoading(false);
          return;
        }

        setLiveMaterials(data ?? []);
        setMaterialsLoading(false);
      } catch {
        if (!active) return;
        setMaterialsError(true);
        setMaterialsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedStudent, userSession.email]);

  const courseInfo = COURSES_DATA.find((c) => c.grade === 10) || COURSES_DATA[4];

  const navItems: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'class_details', label: 'Enrolled Class', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'attendance', label: 'Attendance Record', icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'tests', label: 'Upcoming Tests', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'notices', label: 'Notices & Circulars', icon: <Bell className="w-4 h-4" /> },
    { id: 'assignments', label: 'Assignments', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'materials', label: 'Study Materials', icon: <FolderDown className="w-4 h-4" /> },
    { id: 'marks', label: 'Marks & Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'timetable', label: 'Weekly Timetable', icon: <Calendar className="w-4 h-4" /> },
    { id: 'fee_status', label: 'Fee Status', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'profile', label: 'Student Profile', icon: <User className="w-4 h-4" /> }
  ];

  const handleDownloadMaterial = (title: string) => {
    showToast('Document Downloaded', `Simulated downloading: "${title}" (PDF notes)`);
  };

  const handleDownloadReceipt = (receiptNo?: string) => {
    showToast('Fee Receipt', `Simulated receipt download for ${receiptNo || 'GKC-RCP-2026'}`);
  };

  const handleLeaveRequest = () => {
    showToast('Leave Note Submitted', 'Leave application sent to batch coordinator.');
  };

  return (
    <div className="min-h-screen workspace-mesh flex flex-col">
      
      {/* Top Banner Notice for Fictional Demo */}
      <div className="bg-slate-900 text-amber-300 px-4 py-2 text-xs flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>{isAuthenticatedStudent ? 'Student Portal' : 'Student Portal Demo'} · Active Student: {displayStudentName} ({displayEnrolledClass})</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="hover:text-white underline text-[11px]"
          >
            Switch Role
          </button>
          <span>·</span>
          <button
            onClick={() => navigate('/')}
            className="hover:text-white underline text-[11px]"
          >
            Public Website
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        <DashboardSidebar items={navItems} active={activeTab} onSelect={setActiveTab} title="Student workspace" name={displayStudentName} onLogout={() => { void logout(); navigate('/login'); }} />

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
              <span className="text-sm font-bold font-serif text-slate-900">Student Portal</span>
            </div>
            <span className="text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {displayRollNumber}
            </span>
          </div>

          {/* Tab Header Breadcrumb */}
          <div className="bg-white/75 backdrop-blur-xl border-b border-indigo-100 px-6 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Student Workspace / {navItems.find((n) => n.id === activeTab)?.label}</p>
              <h1 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <LiveSyncBadge live={isAuthenticatedStudent} />
              <span>Attendance: <strong className="text-emerald-700">{displayAttendanceRate}</strong></span>
              <span>·</span>
              <span>Batch: <strong className="text-slate-900">{displayBatchTime}</strong></span>
            </div>
          </div>

          {/* Dynamic Tab Body */}
          <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">
            
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Attendance Rate</p>
                    <p className="text-2xl font-bold font-serif text-emerald-700 tabular-nums">{displayAttendanceRate}</p>
                    <p className="text-[11px] text-slate-400">Regular attendance record</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Upcoming Test</p>
                    {isAuthenticatedStudent ? (
                      assessmentsLoading ? (
                        <p role="status" className="text-sm text-slate-500 loading-skeleton">Loading tests…</p>
                      ) : assessmentsError ? (
                        <p role="alert" className="text-sm text-rose-700">Tests could not be loaded.</p>
                      ) : liveAssessments[0] ? (
                        <>
                          <p className="text-base font-bold font-serif text-slate-900 truncate">{liveAssessments[0].title}</p>
                          <p className="text-[11px] text-slate-500">{formatAnnouncementDate(liveAssessments[0].testDate)}</p>
                        </>
                      ) : (
                        <p className="text-sm text-slate-500">No upcoming tests</p>
                      )
                    ) : (
                      <>
                        <p className="text-base font-bold font-serif text-slate-900 truncate">Math Assessment 3</p>
                        <p className="text-[11px] text-amber-700 font-medium">In 3 Days (Sep 28)</p>
                      </>
                    )}
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Pending Assignment</p>
                    <p className="text-2xl font-bold font-serif text-amber-600 tabular-nums">
                      {isAuthenticatedStudent ? 0 : assignments.filter((a) => a.status === 'Pending').length}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {isAuthenticatedStudent ? 'Assignments will appear here once published.' : 'Due by end of week'}
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Latest Test Score</p>
                    {isAuthenticatedStudent ? (
                      marksLoading ? (
                        <p role="status" className="text-sm text-slate-500 loading-skeleton">Loading results…</p>
                      ) : marksError ? (
                        <p role="alert" className="text-xs text-rose-700">Results could not be loaded.</p>
                      ) : liveMarks[0] ? (
                        <>
                          <p className="text-2xl font-bold font-serif text-slate-900 tabular-nums">
                            {liveMarks[0].marksObtained ?? '—'} / {liveMarks[0].maxMarks ?? '—'}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {liveMarks[0].marksObtained != null && liveMarks[0].maxMarks != null && liveMarks[0].maxMarks > 0
                              ? `${Math.round((liveMarks[0].marksObtained / liveMarks[0].maxMarks) * 100)}%`
                              : 'Percentage unavailable'}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm text-slate-500">No test results published yet.</p>
                      )
                    ) : (
                      <>
                        <p className="text-2xl font-bold font-serif text-slate-900 tabular-nums">38 / 40</p>
                        <p className="text-[11px] text-emerald-700 font-medium">95.0% (Class Avg: 78.5%)</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Two Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left Column: Today's Lectures & Timetable */}
                  <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold font-serif text-slate-900">Today's Class Schedule</h3>
                      <button
                        onClick={() => setActiveTab('timetable')}
                        className="text-xs text-amber-700 hover:text-amber-800 font-medium"
                      >
                        Full Week
                      </button>
                    </div>

                    {isAuthenticatedStudent ? (
                      <p className="text-xs text-slate-500">Weekly timetable has not been published yet.</p>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-slate-900">Mathematics (Geometry & Circles)</p>
                            <p className="text-[11px] text-slate-500">Faculty: Academic Director · Hall A1</p>
                          </div>
                          <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-1 rounded border border-slate-200">
                            04:30 PM – 05:45 PM
                          </span>
                        </div>

                        <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-slate-900">Science (Physics - Electricity)</p>
                            <p className="text-[11px] text-slate-500">Faculty: Senior Science Mentor · Lab 2</p>
                          </div>
                          <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-1 rounded border border-slate-200">
                            06:00 PM – 07:15 PM
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Pending Homework Quick Action */}
                    <div className="pt-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                        Active Assignment Due
                      </h4>
                      {isAuthenticatedStudent ? (
                        <p className="text-xs text-slate-500">No assignments posted yet.</p>
                      ) : assignments.filter((a) => a.status === 'Pending').slice(0, 1).map((asg) => (
                        <div key={asg.id} className="p-3 bg-amber-50 rounded-lg border border-amber-200 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-amber-950">{asg.title}</p>
                            <p className="text-[11px] text-amber-800">Due: {asg.dueDate} · Subject: {asg.subject}</p>
                          </div>
                          <button
                            onClick={() => {
                              submitAssignment(asg.id);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded transition-colors"
                          >
                            Mark Completed
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Recent Notices */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold font-serif text-slate-900">Announcements</h3>
                      <button
                        onClick={() => setActiveTab('notices')}
                        className="text-xs text-amber-700 hover:text-amber-800 font-medium"
                      >
                        All Notices
                      </button>
                    </div>

                    <div className="space-y-3">
                      {isAuthenticatedStudent && announcementsLoading ? (
                        <p role="status" className="text-xs text-slate-500 loading-skeleton">Loading announcements…</p>
                      ) : isAuthenticatedStudent && announcementsError ? (
                        <p role="alert" className="text-xs text-rose-700">Announcements could not be loaded. Please try again later.</p>
                      ) : isAuthenticatedStudent && displayedNotices.length === 0 ? (
                        <p className="text-xs text-slate-500">No announcements posted yet</p>
                      ) : displayedNotices.slice(0, 3).map((notice) => (
                        <div key={notice.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-amber-700">{notice.category}</span>
                            <span className="text-slate-400">{notice.date}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">{notice.title}</p>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{notice.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 2. ENROLLED CLASS */}
            {activeTab === 'class_details' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                {isAuthenticatedStudent ? (
                  <>
                    <div>
                      <h2 className="text-2xl font-bold font-serif text-slate-900">Your Class Enrollments</h2>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        Your current class and batch assignments.
                      </p>
                    </div>

                    {enrollmentsLoading ? (
                      <p role="status" className="text-xs text-slate-500 loading-skeleton">Loading your class enrollments…</p>
                    ) : enrollmentsError ? (
                      <p role="alert" className="text-xs text-rose-700">Your class enrollments could not be loaded. Please try again later.</p>
                    ) : liveEnrollments.length === 0 ? (
                      <p className="text-xs text-slate-500">You are not enrolled in any class batch yet.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {liveEnrollments.map((enrollment) => (
                          <div key={enrollment.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                            <h3 className="text-lg font-bold font-serif text-slate-900">
                              {enrollment.classNumber != null ? `Class ${enrollment.classNumber}` : 'Class details unavailable'}
                            </h3>
                            <p className="text-sm text-slate-700">
                              {enrollment.batchName || 'Not assigned'}
                            </p>
                            <p className="text-xs text-slate-500">
                              Enrolled: {formatAnnouncementDate(enrollment.enrolledAt)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <div className="text-xs text-amber-700 font-semibold mb-1">
                        Enrolled Batch: {displaySection}
                      </div>
                      <h2 className="text-2xl font-bold font-serif text-slate-900">
                        {courseInfo.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        {courseInfo.tagline}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {courseInfo.subjects.map((sub) => (
                        <div key={sub.name} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                          <h3 className="text-sm font-bold text-slate-900">{sub.name}</h3>
                          <p className="text-xs text-slate-600 leading-snug">{sub.description}</p>
                          <div className="pt-2 border-t border-slate-200/80 text-[11px] text-amber-700 font-medium">
                            Hours: {sub.weeklyHours}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Syllabus Completion & Board Milestone
                      </h4>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: '68%' }} />
                      </div>
                      <div className="flex justify-between text-xs text-slate-500 pt-1">
                        <span>68% Syllabus Covered (Target: 100% by October 31)</span>
                        <span className="font-semibold text-slate-800">Phase 1 in Progress</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 3. ATTENDANCE */}
            {activeTab === 'attendance' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold font-serif text-slate-900">Attendance Log</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                  Overall Attendance Rate: <strong className="text-emerald-700">{displayAttendanceRate}</strong> {!isAuthenticatedStudent && '(Satisfactory requirement: $\\ge 85\\%$)'}
                    </p>
                  </div>
                  {!isAuthenticatedStudent && (
                    <button
                      onClick={handleLeaveRequest}
                      className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors self-start"
                    >
                      Submit Leave Note
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Subject</th>
                        <th className="py-3 px-4">Topic Covered</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {isAuthenticatedStudent ? (
                        attendanceLoading ? (
                          <tr><td colSpan={4} role="status" className="py-6 px-4 text-center text-slate-500 loading-skeleton">Loading attendance…</td></tr>
                        ) : attendanceError ? (
                          <tr><td colSpan={4} role="alert" className="py-6 px-4 text-center text-rose-700">Attendance could not be loaded. Please try again later.</td></tr>
                        ) : liveAttendance.length === 0 ? (
                          <tr><td colSpan={4} className="py-6 px-4 text-center text-slate-500">No attendance records posted yet.</td></tr>
                        ) : liveAttendance.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-mono font-medium text-slate-900">{formatAnnouncementDate(row.attendanceDate)}</td>
                            <td className="py-3 px-4 font-semibold text-slate-800">{row.classNumber != null ? `Class ${row.classNumber}` : 'Class details unavailable'}</td>
                            <td className="py-3 px-4 text-slate-600">{row.batchName || '—'}</td>
                            <td className="py-3 px-4 text-right">
                              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${row.status.toLowerCase() === 'present' ? 'bg-emerald-100 text-emerald-800' : row.status.toLowerCase() === 'late' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : DEMO_ATTENDANCE_HISTORY.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono font-medium text-slate-900">{row.date}</td>
                          <td className="py-3 px-4 font-semibold text-slate-800">{row.subject}</td>
                          <td className="py-3 px-4 text-slate-600">{row.topic}</td>
                          <td className="py-3 px-4 text-right">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${row.status === 'Present' ? 'bg-emerald-100 text-emerald-800' : row.status === 'Late' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. UPCOMING TESTS */}
            {activeTab === 'tests' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Upcoming Test Schedule</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Prepare thoroughly for scheduled chapter checks and periodic assessments.
                  </p>
                </div>

                <div className="space-y-4">
                  {isAuthenticatedStudent ? (
                    assessmentsLoading ? (
                      <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading upcoming tests…</p>
                    ) : assessmentsError ? (
                      <p role="alert" className="py-6 text-center text-xs text-rose-700">Upcoming tests could not be loaded. Please try again later.</p>
                    ) : liveAssessments.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">No upcoming tests scheduled yet.</p>
                    ) : liveAssessments.map((test) => (
                      <div key={test.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              {test.subject || 'Assessment'}
                            </span>
                            <h3 className="text-base font-bold text-slate-900 mt-1">{test.title}</h3>
                          </div>
                          <div className="text-right text-xs">
                            <p className="font-bold text-slate-900">{formatAnnouncementDate(test.testDate)}</p>
                            <p className="text-slate-500">
                              {test.classNumber != null ? `Class ${test.classNumber}` : 'Class details unavailable'} · {test.batchName || 'Batch not assigned'}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600">
                          Maximum marks: <strong className="text-slate-800">{test.maxMarks ?? '—'}</strong>
                        </p>
                      </div>
                    ))
                  ) : DEMO_UPCOMING_TESTS.map((test) => (
                    <div
                      key={test.id}
                      className="p-5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white transition-colors space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            {test.subject}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-1">{test.title}</h3>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-bold text-slate-900">{test.date}</p>
                          <p className="text-slate-500">{test.time} ({test.duration})</p>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Syllabus Scope: </span>
                        {test.syllabus}
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                        <span>Total Marks: <strong className="text-slate-800">{test.totalMarks} Marks</strong></span>
                        <button
                          onClick={() => showToast('Admit Card Demo', `Hall slip for ${test.title} is ready at reception.`)}
                          className="text-amber-700 hover:text-amber-800 font-semibold"
                        >
                          View Test Guidelines
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. NOTICES */}
            {activeTab === 'notices' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Institute Circulars & Notices</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official announcements from the EduFlow Academic Dean Office.
                  </p>
                </div>

                <div className="space-y-4">
                  {isAuthenticatedStudent && announcementsLoading ? (
                    <p role="status" className="text-xs text-slate-500 loading-skeleton">Loading announcements…</p>
                  ) : isAuthenticatedStudent && announcementsError ? (
                    <p role="alert" className="text-xs text-rose-700">Announcements could not be loaded. Please try again later.</p>
                  ) : isAuthenticatedStudent && displayedNotices.length === 0 ? (
                    <p className="text-xs text-slate-500">No announcements posted yet</p>
                  ) : displayedNotices.map((n) => (
                    <div
                      key={n.id}
                      className={`p-5 rounded-xl border ${
                        n.important ? 'border-amber-200 bg-amber-50/50' : 'border-slate-200 bg-white'
                      } space-y-2`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-amber-800">{n.category}</span>
                        <span className="text-slate-500">{n.date}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{n.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. ASSIGNMENTS */}
            {activeTab === 'assignments' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Homework & Problem Sets</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Complete and submit assigned tasks before the deadline for faculty evaluation.
                  </p>
                </div>

                <div className="space-y-4">
                  {isAuthenticatedStudent ? (
                    assessmentsLoading ? (
                      <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading assignments…</p>
                    ) : assessmentsError ? (
                      <p role="alert" className="py-6 text-center text-xs text-rose-700">Assignments could not be loaded. Please try again later.</p>
                    ) : liveAssessments.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">No assignments posted yet.</p>
                    ) : liveAssessments.map((assessment) => {
                      const grade = liveMarks.find((mark) => mark.assessmentId === assessment.id);
                      const batchLabel = [
                        assessment.classNumber != null ? `Class ${assessment.classNumber}` : null,
                        assessment.batchName
                      ].filter(Boolean).join(' · ') || 'Batch not assigned';
                      return (
                        <article key={assessment.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">{assessment.subject || 'Assessment'}</span>
                              <h3 className="text-base font-bold text-slate-900 mt-1">{assessment.title}</h3>
                            </div>
                            <span className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 text-slate-700">
                              {marksLoading ? 'Loading grade…' : marksError ? 'Grade unavailable' : grade?.marksObtained != null
                                ? `Graded: ${grade.marksObtained} / ${assessment.maxMarks ?? grade.maxMarks ?? '—'}`
                                : 'Assigned'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span>{batchLabel}</span>
                            <span>Due / Test Date: <strong className="text-slate-700">{formatAnnouncementDate(assessment.testDate)}</strong></span>
                            <span>Maximum Marks: <strong className="text-slate-700">{assessment.maxMarks ?? '—'}</strong></span>
                          </div>
                          {assessment.instructions && <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{assessment.instructions}</p>}
                          {isSafeMaterialUrl(assessment.materialUrl) ? (
                            <a href={assessment.materialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg">Open Assignment Link</a>
                          ) : assessment.materialUrl ? (
                            <button type="button" disabled className="px-3 py-1.5 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed">Open Assignment Link</button>
                          ) : null}
                        </article>
                      );
                    })
                  ) : assignments.map((asg) => (
                    <div
                      key={asg.id}
                      className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {asg.subject}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-1">{asg.title}</h3>
                        </div>
                        <span
                          className={`px-2.5 py-1 text-xs font-semibold rounded ${
                            asg.status === 'Evaluated'
                              ? 'bg-emerald-100 text-emerald-800'
                              : asg.status === 'Submitted'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {asg.status} {asg.score ? `(${asg.score})` : ''}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{asg.description}</p>

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200">
                        <span>Assigned: {asg.assignedDate} · Due: <strong className="text-slate-800">{asg.dueDate}</strong></span>
                        {asg.status === 'Pending' && (
                          <button
                            onClick={() => submitAssignment(asg.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded transition-colors flex items-center gap-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Submit Assignment Work</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. STUDY MATERIALS */}
            {activeTab === 'materials' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Study Materials & Notes Archive</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Download chapter summaries, formula sheets, and past question papers prepared by faculty.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {isAuthenticatedStudent ? (
                    materialsLoading ? (
                      <p role="status" className="md:col-span-2 text-xs text-slate-500 loading-skeleton">Loading study materials…</p>
                    ) : materialsError ? (
                      <p role="alert" className="md:col-span-2 text-xs text-rose-700">Study materials could not be loaded. Please try again later.</p>
                    ) : liveMaterials.length === 0 ? (
                      <p className="md:col-span-2 text-xs text-slate-500">No study materials uploaded yet.</p>
                    ) : liveMaterials.map((material) => (
                      <div
                        key={material.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4 hover:bg-white transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                              {material.class_id ? 'Class Material' : 'General Resource'}
                            </span>
                            <span className="text-[11px] text-slate-500">{formatAnnouncementDate(material.created_at)}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug break-words">{material.title}</h4>
                          {material.description && <p className="text-xs text-slate-500 break-words">{material.description}</p>}
                        </div>
                        {isSafeMaterialUrl(material.file_url) ? (
                          <a
                            href={material.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
                          >
                            Open Material
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="px-3 py-2 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed shrink-0"
                            title="Material link unavailable"
                          >
                            Open Material
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    DEMO_STUDY_MATERIALS.map((mat) => (
                      <div
                        key={mat.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4 hover:bg-white transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                              {mat.subject}
                            </span>
                            <span className="text-[11px] text-slate-500">{mat.type} · {mat.fileSize}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">{mat.title}</h4>
                          <p className="text-xs text-slate-500">{mat.topic}</p>
                        </div>

                        <button
                          onClick={() => handleDownloadMaterial(mat.title)}
                          className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
                          title="Download Note"
                          aria-label="Download Note"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 8. MARKS & REPORT */}
            {activeTab === 'marks' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Marks & Academic Progress</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Performance review across unit tests and internal periodic examinations.
                  </p>
                </div>

                <div className="space-y-4">
                  {isAuthenticatedStudent ? (
                    marksLoading ? (
                      <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading test results…</p>
                    ) : marksError ? (
                      <p role="alert" className="py-6 text-center text-xs text-rose-700">Test results could not be loaded. Please try again later.</p>
                    ) : liveMarks.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">No test results published yet.</p>
                    ) : liveMarks.map((result) => {
                      const percentage = result.marksObtained != null && result.maxMarks != null && result.maxMarks > 0
                        ? `${Math.round((result.marksObtained / result.maxMarks) * 100)}%`
                        : '—';
                      return (
                        <div key={result.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <span className="text-xs font-semibold text-slate-500">
                                {result.subject || 'Assessment'} · {formatAnnouncementDate(result.testDate)}
                              </span>
                              <h3 className="text-base font-bold text-slate-900">{result.title || 'Untitled assessment'}</h3>
                            </div>
                            <div className="text-right">
                              <span className="text-xl font-bold font-serif text-slate-900 tabular-nums">{result.marksObtained ?? '—'}</span>
                              <span className="text-xs text-slate-500"> / {result.maxMarks ?? '—'}</span>
                              <p className="text-[11px] text-slate-500">Percentage: {percentage}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : DEMO_TEST_RESULTS.map((res) => (
                    <div
                      key={res.id}
                      className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-slate-500">{res.subject} · {res.date}</span>
                          <h3 className="text-base font-bold text-slate-900">{res.testTitle}</h3>
                        </div>
                        <div className="text-right">
                          <span className="text-xl font-bold font-serif text-slate-900 tabular-nums">
                            {res.marksObtained}
                          </span>
                          <span className="text-xs text-slate-500"> / {res.totalMarks}</span>
                          <p className="text-[11px] text-slate-500">
                            Class Avg: {res.classAverage} · Top: {res.highestMarks}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700">
                        <strong className="text-slate-900">Mentor Remarks: </strong>
                        {res.remarks}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 9. TIMETABLE */}
            {activeTab === 'timetable' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Weekly Batch Timetable</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isAuthenticatedStudent ? 'Your published batch timetable will appear here.' : 'Standard schedule for Class 10 Batch Alpha (Evening Session).'}
                  </p>
                </div>

                {isAuthenticatedStudent ? (
                  <p className="py-6 text-center text-xs text-slate-500">Weekly timetable has not been published yet.</p>
                ) : <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Day</th>
                        <th className="py-3 px-4">Time Slot</th>
                        <th className="py-3 px-4">Subject</th>
                        <th className="py-3 px-4">Faculty Mentor</th>
                        <th className="py-3 px-4 text-right">Venue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {DEMO_TIMETABLE.map((slot, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-semibold text-slate-900">{slot.day}</td>
                          <td className="py-3 px-4 font-mono text-slate-700">{slot.time}</td>
                          <td className="py-3 px-4 font-bold text-slate-800">{slot.subject}</td>
                          <td className="py-3 px-4 text-slate-600">{slot.faculty}</td>
                          <td className="py-3 px-4 text-right font-medium text-slate-700">{slot.room}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>}
              </div>
            )}

            {/* 10. FEE STATUS */}
            {activeTab === 'fee_status' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Installment & Fee Record</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Academic session 2026–27 fee records and receipt downloads.
                  </p>
                </div>

                <div className="space-y-3">
                  {isAuthenticatedStudent ? (
                    <p className="py-6 text-center text-xs text-slate-500">No fee records available yet.</p>
                  ) : DEMO_FEE_RECORDS.map((fee, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                              fee.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {fee.status}
                          </span>
                          <span className="text-xs text-slate-500">Due: {fee.dueDate}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">{fee.term}</h4>
                        {fee.receiptNo && (
                          <p className="text-[11px] text-slate-500 font-mono">Receipt: {fee.receiptNo}</p>
                        )}
                      </div>

                      {fee.receiptNo ? (
                        <button
                          onClick={() => handleDownloadReceipt(fee.receiptNo)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-center"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <span>Download Receipt</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Scheduled installment</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 11. PROFILE */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm max-w-2xl">
                <div>
                  <h2 className="text-xl font-bold font-serif text-slate-900">Student Profile</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official registration records on institute master registry.
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-slate-400">Full Name</span>
                      <p className="font-bold text-slate-900 mt-0.5">{displayStudentName}</p>
                    </div>
                    {isAuthenticatedStudent && (
                      <div>
                        <span className="text-slate-400">Email</span>
                        <p className="font-bold text-slate-900 mt-0.5 break-all">{displayStudentEmail}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-400">Student Roll ID</span>
                      <p className="font-bold font-mono text-slate-900 mt-0.5">{displayRollNumber}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Enrolled Grade</span>
                      <p className="font-bold text-slate-900 mt-0.5">{displayEnrolledClass}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Section & Batch</span>
                      <p className="font-bold text-slate-900 mt-0.5">{displaySection}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Parent / Guardian</span>
                      <p className="font-bold text-slate-900 mt-0.5">{isAuthenticatedStudent ? '—' : studentProfile.parentName}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Parent Phone</span>
                      <p className="font-bold text-slate-900 mt-0.5">{isAuthenticatedStudent ? '—' : studentProfile.parentContact}</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    To update emergency contacts or batch preferences, please contact the front office desk in person.
                  </p>
                </div>
              </div>
            )}

          </div>

        </main>

      </div>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 bg-white flex flex-col p-4 shadow-xl z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="font-bold font-serif text-slate-900">Student Navigation</span>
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
