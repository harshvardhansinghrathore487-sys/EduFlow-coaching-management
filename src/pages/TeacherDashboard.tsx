import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/Supabase';
import { DashboardSidebar, LiveSyncBadge } from '../components/common/DashboardSidebar';
import { AssessmentTrend, KpiCard } from '../components/common/DashboardVisuals';
import {
  Users,
  CalendarCheck,
  BookOpen,
  FolderPlus,
  BarChart3,
  Calendar,
  Bell,
  LogOut,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  FileText,
  Clock,
  Sparkles
} from 'lucide-react';
import { TEACHER_STUDENTS_LIST, DEMO_TIMETABLE } from '../data/syntheticData';

type TeacherClassRecord = {
  id: string;
  class_number: number | null;
  batch_name: string | null;
  created_at: string | null;
};

type TeacherEnrollmentRecord = {
  id: string;
  student_id: string;
  class_id: string;
  enrolled_at: string | null;
};

type TeacherProfileRecord = {
  id: string;
  full_name: string | null;
  phone: string | null;
};

type TeacherMaterialRecord = {
  id: string;
  class_id: string | null;
  title: string;
  description: string | null;
  file_url: string | null;
  created_at: string;
};

type TeacherAnnouncementRecord = {
  id: string;
  title: string;
  message: string;
  class_id: string | null;
  created_at: string;
};

type TeacherAssessmentRecord = {
  id: string;
  class_id: string;
  title: string;
  subject: string | null;
  test_date: string | null;
  max_marks: number | null;
  instructions: string | null;
  material_url: string | null;
  created_at: string | null;
};

type TeacherAttendanceRecord = {
  id: string;
  student_id: string;
  status: string;
};

type TeacherMarkRecord = {
  id: string;
  student_id: string;
  marks_obtained: number | null;
};

type TeacherFormFeedback = { type: 'success' | 'error'; message: string } | null;

type LiveTeacherStudent = {
  enrollmentId: string;
  id: string;
  fullName: string;
  phone: string | null;
  classId: string;
  classNumber: number | null;
  batchName: string | null;
  enrolledAt: string | null;
};

const formatTeacherDate = (value: string | null | undefined): string => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const isSafeTeacherMaterialUrl = (value: string | null | undefined): value is string =>
  typeof value === 'string' && (value.startsWith('http://') || value.startsWith('https://'));

const getTodayDateInputValue = (): string => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

type TeacherTab =
  | 'batches'
  | 'students'
  | 'attendance'
  | 'assignments'
  | 'marks_entry'
  | 'timetable'
  | 'announcements';

export const TeacherDashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    userSession,
    isDemoSession,
    isSupabaseAuthenticated,
    logout,
    assignments,
    createAssignment,
    notices,
    addNotice,
    teacherAttendance,
    toggleAttendance,
    markAllPresent,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<TeacherTab>('batches');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  // Modals
  const [newAsgModalOpen, setNewAsgModalOpen] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgSubject, setAsgSubject] = useState('Mathematics');
  const [asgDueDate, setAsgDueDate] = useState('2026-10-02');
  const [asgDesc, setAsgDesc] = useState('');

  const [newNoticeModalOpen, setNewNoticeModalOpen] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<'Academic' | 'Exam' | 'Holiday' | 'General'>('Academic');
  const [noticeContent, setNoticeContent] = useState('');

  const [liveClasses, setLiveClasses] = useState<TeacherClassRecord[]>([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classesError, setClassesError] = useState(false);
  const [liveEnrollments, setLiveEnrollments] = useState<TeacherEnrollmentRecord[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [enrollmentsError, setEnrollmentsError] = useState(false);
  const [liveProfiles, setLiveProfiles] = useState<TeacherProfileRecord[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profilesError, setProfilesError] = useState(false);
  const [liveMaterials, setLiveMaterials] = useState<TeacherMaterialRecord[]>([]);
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [materialsError, setMaterialsError] = useState(false);
  const [liveAnnouncements, setLiveAnnouncements] = useState<TeacherAnnouncementRecord[]>([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementsError, setAnnouncementsError] = useState(false);
  const [liveAssessments, setLiveAssessments] = useState<TeacherAssessmentRecord[]>([]);
  const [assessmentsLoading, setAssessmentsLoading] = useState(false);
  const [assessmentsError, setAssessmentsError] = useState(false);
  const [attendanceClassId, setAttendanceClassId] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(getTodayDateInputValue);
  const [existingAttendance, setExistingAttendance] = useState<TeacherAttendanceRecord[]>([]);
  const [attendanceDrafts, setAttendanceDrafts] = useState<Record<string, 'Present' | 'Absent'>>({});
  const [attendanceRowsLoading, setAttendanceRowsLoading] = useState(false);
  const [attendanceRowsError, setAttendanceRowsError] = useState(false);
  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false);
  const [attendanceFeedback, setAttendanceFeedback] = useState<TeacherFormFeedback>(null);
  const [assessmentClassId, setAssessmentClassId] = useState('');
  const [assessmentSubject, setAssessmentSubject] = useState('');
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [assessmentInstructions, setAssessmentInstructions] = useState('');
  const [assessmentMaterialUrl, setAssessmentMaterialUrl] = useState('');
  const [assessmentTestDate, setAssessmentTestDate] = useState(getTodayDateInputValue);
  const [assessmentMaxMarks, setAssessmentMaxMarks] = useState('40');
  const [assessmentSubmitting, setAssessmentSubmitting] = useState(false);
  const [assessmentFeedback, setAssessmentFeedback] = useState<TeacherFormFeedback>(null);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [existingMarks, setExistingMarks] = useState<TeacherMarkRecord[]>([]);
  const [marksDrafts, setMarksDrafts] = useState<Record<string, string>>({});
  const [marksLoading, setMarksLoading] = useState(false);
  const [marksError, setMarksError] = useState(false);
  const [marksSubmitting, setMarksSubmitting] = useState(false);
  const [marksFeedback, setMarksFeedback] = useState<TeacherFormFeedback>(null);
  const [materialClassId, setMaterialClassId] = useState('');
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialDescription, setMaterialDescription] = useState('');
  const [materialUrl, setMaterialUrl] = useState('');
  const [materialSubmitting, setMaterialSubmitting] = useState(false);
  const [materialFeedback, setMaterialFeedback] = useState<TeacherFormFeedback>(null);
  const [announcementClassId, setAnnouncementClassId] = useState('');
  const [liveAnnouncementTitle, setLiveAnnouncementTitle] = useState('');
  const [liveAnnouncementMessage, setLiveAnnouncementMessage] = useState('');
  const [liveAnnouncementSubmitting, setLiveAnnouncementSubmitting] = useState(false);
  const [liveAnnouncementFeedback, setLiveAnnouncementFeedback] = useState<TeacherFormFeedback>(null);

  const isAuthenticatedTeacher = isSupabaseAuthenticated && !isDemoSession;
  const displayTeacherName = userSession.name.trim() || 'Faculty';

  useEffect(() => {
    if (!isAuthenticatedTeacher) {
      setLiveClasses([]);
      setClassesLoading(false);
      setClassesError(false);
      setLiveEnrollments([]);
      setEnrollmentsLoading(false);
      setEnrollmentsError(false);
      setLiveProfiles([]);
      setProfilesLoading(false);
      setProfilesError(false);
      setLiveMaterials([]);
      setMaterialsLoading(false);
      setMaterialsError(false);
      setLiveAnnouncements([]);
      setAnnouncementsLoading(false);
      setAnnouncementsError(false);
      setLiveAssessments([]);
      setAssessmentsLoading(false);
      setAssessmentsError(false);
      return;
    }

    let active = true;
    setLiveClasses([]);
    setClassesLoading(true);
    setClassesError(false);
    setLiveEnrollments([]);
    setEnrollmentsLoading(true);
    setEnrollmentsError(false);
    setLiveProfiles([]);
    setProfilesLoading(true);
    setProfilesError(false);
    setLiveMaterials([]);
    setMaterialsLoading(true);
    setMaterialsError(false);
    setLiveAnnouncements([]);
    setAnnouncementsLoading(true);
    setAnnouncementsError(false);
    setLiveAssessments([]);
    setAssessmentsLoading(true);
    setAssessmentsError(false);

    const loadClassRosterAndAssessments = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (!active) return;
        if (userError || !user) throw userError ?? new Error('No authenticated user');

        const { data: classData, error: classError } = await supabase
          .from('classes')
          .select('id, class_number, batch_name, created_at')
          .eq('teacher_id', user.id)
          .order('class_number', { ascending: true });
        if (!active) return;
        if (classError) {
          setClassesError(true);
          setEnrollmentsError(true);
          setProfilesError(true);
          setAssessmentsError(true);
          setClassesLoading(false);
          setEnrollmentsLoading(false);
          setProfilesLoading(false);
          setAssessmentsLoading(false);
          return;
        }

        const assignedClasses = (classData ?? []) as TeacherClassRecord[];
        setLiveClasses(assignedClasses);
        setClassesLoading(false);
        const assignedClassIds = assignedClasses.map((classRecord) => classRecord.id);
        if (assignedClassIds.length === 0) {
          setLiveEnrollments([]);
          setEnrollmentsLoading(false);
          setLiveProfiles([]);
          setProfilesLoading(false);
          setLiveAssessments([]);
          setAssessmentsLoading(false);
          return;
        }

        const [enrollmentResult, assessmentResult] = await Promise.all([
          supabase
            .from('enrollments')
            .select('id, student_id, class_id, enrolled_at')
            .in('class_id', assignedClassIds),
          supabase
            .from('assessments')
            .select('id, class_id, title, subject, test_date, max_marks, instructions, material_url, created_at')
            .in('class_id', assignedClassIds)
            .order('test_date', { ascending: false })
        ]);
        if (!active) return;

        const enrollments = (enrollmentResult.data ?? []) as TeacherEnrollmentRecord[];
        if (enrollmentResult.error) setEnrollmentsError(true);
        else setLiveEnrollments(enrollments);
        setEnrollmentsLoading(false);

        if (assessmentResult.error) setAssessmentsError(true);
        else setLiveAssessments((assessmentResult.data ?? []) as TeacherAssessmentRecord[]);
        setAssessmentsLoading(false);

        const studentIds = [...new Set(enrollments.map((enrollment) => enrollment.student_id))];
        if (enrollmentResult.error || studentIds.length === 0) {
          setLiveProfiles([]);
          setProfilesLoading(false);
          if (enrollmentResult.error) setProfilesError(true);
          return;
        }

        try {
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('id, full_name, phone')
            .in('id', studentIds);
          if (!active) return;
          if (profileError) setProfilesError(true);
          else setLiveProfiles((profileData ?? []) as TeacherProfileRecord[]);
        } catch {
          if (active) setProfilesError(true);
        } finally {
          if (active) setProfilesLoading(false);
        }
      } catch {
        if (!active) return;
        setClassesError(true);
        setEnrollmentsError(true);
        setProfilesError(true);
        setAssessmentsError(true);
        setClassesLoading(false);
        setEnrollmentsLoading(false);
        setProfilesLoading(false);
        setAssessmentsLoading(false);
      }
    };

    const loadMaterials = async () => {
      try {
        const { data, error } = await supabase
          .from('study_materials')
          .select('id, class_id, title, description, file_url, created_at')
          .order('created_at', { ascending: false });
        if (!active) return;
        if (error) setMaterialsError(true);
        else setLiveMaterials((data ?? []) as TeacherMaterialRecord[]);
      } catch {
        if (active) setMaterialsError(true);
      } finally {
        if (active) setMaterialsLoading(false);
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
        else setLiveAnnouncements((data ?? []) as TeacherAnnouncementRecord[]);
      } catch {
        if (active) setAnnouncementsError(true);
      } finally {
        if (active) setAnnouncementsLoading(false);
      }
    };

    void Promise.all([loadClassRosterAndAssessments(), loadMaterials(), loadAnnouncements()]);
    return () => {
      active = false;
    };
  }, [isAuthenticatedTeacher, userSession.email]);

  // Marks Entry demo state
  const [marksState, setMarksState] = useState<Record<string, number>>({
    S1: 38,
    S2: 36,
    S3: 39,
    S4: 28,
    S5: 40,
    S6: 34,
    S7: 33,
    S8: 29,
    S9: 38,
    S10: 36
  });

  const filteredStudents = TEACHER_STUDENTS_LIST.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.roll.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const liveTeacherStudents = useMemo<LiveTeacherStudent[]>(() => liveEnrollments.flatMap((enrollment) => {
    const profile = liveProfiles.find((candidate) => candidate.id === enrollment.student_id);
    const assignedClass = liveClasses.find((candidate) => candidate.id === enrollment.class_id);
    if (!profile) return [];
    return [{
      enrollmentId: enrollment.id,
      id: profile.id,
      fullName: profile.full_name || 'Student',
      phone: profile.phone,
      classId: enrollment.class_id,
      classNumber: assignedClass?.class_number ?? null,
      batchName: assignedClass?.batch_name ?? null,
      enrolledAt: enrollment.enrolled_at
    }];
  }), [liveEnrollments, liveProfiles, liveClasses]);
  const filteredLiveStudents = useMemo(() => liveTeacherStudents.filter((student) =>
    student.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
    (student.batchName ?? '').toLowerCase().includes(studentSearch.toLowerCase())
  ), [liveTeacherStudents, studentSearch]);

  useEffect(() => {
    if (!isAuthenticatedTeacher) return;
    const firstClassId = liveClasses[0]?.id ?? '';
    const retainAssignedClass = (currentId: string) =>
      liveClasses.some((classRecord) => classRecord.id === currentId) ? currentId : firstClassId;
    setAttendanceClassId(retainAssignedClass);
    setAssessmentClassId(retainAssignedClass);
    setMaterialClassId(retainAssignedClass);
    setAnnouncementClassId(retainAssignedClass);
  }, [isAuthenticatedTeacher, liveClasses]);

  useEffect(() => {
    if (!isAuthenticatedTeacher) return;
    const selectedStillExists = liveAssessments.some((assessment) => assessment.id === selectedAssessmentId);
    if (!selectedStillExists) setSelectedAssessmentId(liveAssessments[0]?.id ?? '');
  }, [isAuthenticatedTeacher, liveAssessments, selectedAssessmentId]);

  useEffect(() => {
    if (!isAuthenticatedTeacher || !attendanceClassId || !attendanceDate) {
      setExistingAttendance([]);
      setAttendanceDrafts({});
      setAttendanceRowsLoading(false);
      setAttendanceRowsError(false);
      return;
    }

    let active = true;
    setExistingAttendance([]);
    setAttendanceDrafts({});
    setAttendanceRowsLoading(true);
    setAttendanceRowsError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('attendance')
          .select('id, student_id, status')
          .eq('class_id', attendanceClassId)
          .eq('attendance_date', attendanceDate);
        if (!active) return;
        if (error) {
          setAttendanceRowsError(true);
          setAttendanceRowsLoading(false);
          return;
        }

        const rows = (data ?? []) as TeacherAttendanceRecord[];
        setExistingAttendance(rows);
        const drafts: Record<string, 'Present' | 'Absent'> = {};
        liveTeacherStudents
          .filter((student) => student.classId === attendanceClassId)
          .forEach((student) => {
            const existing = rows.find((row) => row.student_id === student.id);
            const normalizedStatus = existing?.status.toLowerCase();
            drafts[student.id] = normalizedStatus === 'present' ? 'Present' : normalizedStatus === 'absent' ? 'Absent' : 'Present';
          });
        setAttendanceDrafts(drafts);
        setAttendanceRowsLoading(false);
      } catch {
        if (!active) return;
        setAttendanceRowsError(true);
        setAttendanceRowsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticatedTeacher, attendanceClassId, attendanceDate, liveTeacherStudents]);

  useEffect(() => {
    if (!isAuthenticatedTeacher || !selectedAssessmentId) {
      setExistingMarks([]);
      setMarksDrafts({});
      setMarksLoading(false);
      setMarksError(false);
      return;
    }

    let active = true;
    setExistingMarks([]);
    setMarksDrafts({});
    setMarksLoading(true);
    setMarksError(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('marks')
          .select('id, student_id, marks_obtained')
          .eq('assessment_id', selectedAssessmentId);
        if (!active) return;
        if (error) {
          setMarksError(true);
          setMarksLoading(false);
          return;
        }

        const rows = (data ?? []) as TeacherMarkRecord[];
        setExistingMarks(rows);
        const drafts: Record<string, string> = {};
        liveTeacherStudents.forEach((student) => {
          const existing = rows.find((row) => row.student_id === student.id);
          if (existing?.marks_obtained != null) drafts[student.id] = String(existing.marks_obtained);
        });
        setMarksDrafts(drafts);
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
  }, [isAuthenticatedTeacher, selectedAssessmentId, liveTeacherStudents]);

  const refreshLiveAssessments = async (): Promise<boolean> => {
    if (liveClasses.length === 0) {
      setLiveAssessments([]);
      setAssessmentsLoading(false);
      setAssessmentsError(false);
      return true;
    }
    setAssessmentsLoading(true);
    setAssessmentsError(false);
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('id, class_id, title, subject, test_date, max_marks, instructions, material_url, created_at')
        .in('class_id', liveClasses.map((classRecord) => classRecord.id))
        .order('test_date', { ascending: false });
      if (error) throw error;
      setLiveAssessments((data ?? []) as TeacherAssessmentRecord[]);
      return true;
    } catch {
      setAssessmentsError(true);
      return false;
    } finally {
      setAssessmentsLoading(false);
    }
  };

  const refreshLiveMaterials = async (): Promise<boolean> => {
    setMaterialsLoading(true);
    setMaterialsError(false);
    try {
      const { data, error } = await supabase
        .from('study_materials')
        .select('id, class_id, title, description, file_url, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setLiveMaterials((data ?? []) as TeacherMaterialRecord[]);
      return true;
    } catch {
      setMaterialsError(true);
      return false;
    } finally {
      setMaterialsLoading(false);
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
      setLiveAnnouncements((data ?? []) as TeacherAnnouncementRecord[]);
      return true;
    } catch {
      setAnnouncementsError(true);
      return false;
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  const refreshAttendanceRows = async (): Promise<boolean> => {
    if (!attendanceClassId || !attendanceDate) return false;
    setAttendanceRowsLoading(true);
    setAttendanceRowsError(false);
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select('id, student_id, status')
        .eq('class_id', attendanceClassId)
        .eq('attendance_date', attendanceDate);
      if (error) throw error;
      setExistingAttendance((data ?? []) as TeacherAttendanceRecord[]);
      return true;
    } catch {
      setAttendanceRowsError(true);
      return false;
    } finally {
      setAttendanceRowsLoading(false);
    }
  };

  const refreshMarks = async (assessmentId: string): Promise<boolean> => {
    setMarksLoading(true);
    setMarksError(false);
    try {
      const { data, error } = await supabase
        .from('marks')
        .select('id, student_id, marks_obtained')
        .eq('assessment_id', assessmentId);
      if (error) throw error;
      const rows = (data ?? []) as TeacherMarkRecord[];
      setExistingMarks(rows);
      const assessment = liveAssessments.find((item) => item.id === assessmentId);
      const roster = liveTeacherStudents.filter((student) => student.classId === assessment?.class_id);
      const drafts: Record<string, string> = {};
      roster.forEach((student) => {
        const existing = rows.find((row) => row.student_id === student.id);
        if (existing?.marks_obtained != null) drafts[student.id] = String(existing.marks_obtained);
      });
      setMarksDrafts(drafts);
      return true;
    } catch {
      setMarksError(true);
      return false;
    } finally {
      setMarksLoading(false);
    }
  };

  const handleSaveLiveAttendance = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedTeacher) return;
    if (!attendanceClassId || !attendanceDate || attendanceRowsLoading || attendanceRowsError) {
      setAttendanceFeedback({ type: 'error', message: 'Select a batch and date, and wait for existing attendance to load.' });
      return;
    }
    const roster = liveTeacherStudents.filter((student) => student.classId === attendanceClassId);
    if (roster.length === 0) {
      setAttendanceFeedback({ type: 'error', message: 'There are no enrolled students in the selected batch.' });
      return;
    }

    setAttendanceSubmitting(true);
    setAttendanceFeedback(null);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setAttendanceFeedback({ type: 'error', message: 'Your session could not be verified. Sign in again and retry.' });
        return;
      }

      const rosterIds = new Set(roster.map((student) => student.id));
      const currentRows = existingAttendance.filter((row) => rosterIds.has(row.student_id));
      const existingStudentIds = new Set(currentRows.map((row) => row.student_id));
      const updateResults = await Promise.all(currentRows.map((row) =>
        supabase.from('attendance').update({
          status: (attendanceDrafts[row.student_id] ?? 'Absent').toLowerCase(),
          marked_by: user.id
        }).eq('id', row.id)
      ));
      const newRows = roster
        .filter((student) => !existingStudentIds.has(student.id))
        .map((student) => ({
          student_id: student.id,
          class_id: attendanceClassId,
          attendance_date: attendanceDate,
          status: (attendanceDrafts[student.id] ?? 'Absent').toLowerCase(),
          marked_by: user.id
        }));
      const { error: insertError } = newRows.length
        ? await supabase.from('attendance').insert(newRows)
        : { error: null };

      if (updateResults.some((result) => result.error) || insertError) {
        setAttendanceFeedback({ type: 'error', message: 'Some attendance records could not be saved. Reload the date and review the results.' });
        await refreshAttendanceRows();
        return;
      }

      const refreshed = await refreshAttendanceRows();
      setAttendanceFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Attendance saved successfully.' : 'Attendance saved, but the records could not be refreshed.'
      });
    } catch {
      setAttendanceFeedback({ type: 'error', message: 'Attendance could not be saved. Please try again.' });
      await refreshAttendanceRows();
    } finally {
      setAttendanceSubmitting(false);
    }
  };

  const handleCreateLiveAssessment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedTeacher) return;
    const subject = assessmentSubject.trim();
    const title = assessmentTitle.trim();
    const instructions = assessmentInstructions.trim();
    const materialUrl = assessmentMaterialUrl.trim();
    const maxMarks = Number(assessmentMaxMarks);
    if (!assessmentClassId || !subject || !title || !assessmentTestDate || !Number.isFinite(maxMarks) || maxMarks <= 0) {
      setAssessmentFeedback({ type: 'error', message: 'Enter a subject, title, test date, assigned batch, and maximum marks greater than zero.' });
      return;
    }
    if (materialUrl && !isSafeTeacherMaterialUrl(materialUrl)) {
      setAssessmentFeedback({ type: 'error', message: 'Reference links must start with http:// or https://.' });
      return;
    }

    setAssessmentSubmitting(true);
    setAssessmentFeedback(null);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setAssessmentFeedback({ type: 'error', message: 'Your session could not be verified. Sign in again and retry.' });
        return;
      }
      const { error } = await supabase.from('assessments').insert({
        class_id: assessmentClassId,
        subject,
        title,
        test_date: assessmentTestDate,
        max_marks: maxMarks,
        instructions: instructions || null,
        material_url: materialUrl || null,
        created_by: user.id
      });
      if (error) {
        setAssessmentFeedback({ type: 'error', message: 'The assessment could not be created.' });
        return;
      }

      setAssessmentSubject('');
      setAssessmentTitle('');
      setAssessmentInstructions('');
      setAssessmentMaterialUrl('');
      setAssessmentTestDate(getTodayDateInputValue());
      setAssessmentMaxMarks('40');
      const refreshed = await refreshLiveAssessments();
      setAssessmentFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Assessment created successfully.' : 'Assessment created, but the list could not be refreshed.'
      });
    } catch {
      setAssessmentFeedback({ type: 'error', message: 'The assessment could not be created. Please try again.' });
    } finally {
      setAssessmentSubmitting(false);
    }
  };

  const handleSaveLiveMarks = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedTeacher) return;
    const assessment = liveAssessments.find((item) => item.id === selectedAssessmentId);
    if (!assessment || marksLoading || marksError) {
      setMarksFeedback({ type: 'error', message: 'Select an assessment and wait for its current marks to load.' });
      return;
    }
    const roster = liveTeacherStudents.filter((student) => student.classId === assessment.class_id);
    const maxMarks = assessment.max_marks;
    if (maxMarks == null || maxMarks <= 0 || roster.length === 0) {
      setMarksFeedback({ type: 'error', message: 'This assessment has no valid maximum marks or enrolled students.' });
      return;
    }
    const parsedMarks = new Map<string, number>();
    for (const student of roster) {
      const rawValue = marksDrafts[student.id];
      const value = rawValue == null || rawValue.trim() === '' ? Number.NaN : Number(rawValue);
      if (!Number.isFinite(value) || value < 0 || value > maxMarks) {
        setMarksFeedback({ type: 'error', message: `Enter a mark from 0 to ${maxMarks} for every student.` });
        return;
      }
      parsedMarks.set(student.id, value);
    }

    setMarksSubmitting(true);
    setMarksFeedback(null);
    try {
      const currentRows = existingMarks.filter((row) => parsedMarks.has(row.student_id));
      const existingStudentIds = new Set(currentRows.map((row) => row.student_id));
      const updateResults = await Promise.all(currentRows.map((row) =>
        supabase.from('marks').update({ marks_obtained: parsedMarks.get(row.student_id)! }).eq('id', row.id)
      ));
      const newRows = roster
        .filter((student) => !existingStudentIds.has(student.id))
        .map((student) => ({
          assessment_id: assessment.id,
          student_id: student.id,
          marks_obtained: parsedMarks.get(student.id)!
        }));
      const { error: insertError } = newRows.length
        ? await supabase.from('marks').insert(newRows)
        : { error: null };
      if (updateResults.some((result) => result.error) || insertError) {
        setMarksFeedback({ type: 'error', message: 'Some marks could not be saved. Reload the assessment and review the results.' });
        await refreshMarks(assessment.id);
        return;
      }

      const refreshed = await refreshMarks(assessment.id);
      setMarksFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Marks saved successfully.' : 'Marks saved, but the assessment results could not be refreshed.'
      });
    } catch {
      setMarksFeedback({ type: 'error', message: 'Marks could not be saved. Please try again.' });
      await refreshMarks(assessment.id);
    } finally {
      setMarksSubmitting(false);
    }
  };

  const handlePostLiveMaterial = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedTeacher) return;
    const title = materialTitle.trim();
    const description = materialDescription.trim();
    if (!materialClassId || !title || !isSafeTeacherMaterialUrl(materialUrl.trim())) {
      setMaterialFeedback({ type: 'error', message: 'Choose an assigned batch, enter a title, and provide an HTTP or HTTPS link.' });
      return;
    }
    setMaterialSubmitting(true);
    setMaterialFeedback(null);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setMaterialFeedback({ type: 'error', message: 'Your session could not be verified. Sign in again and retry.' });
        return;
      }
      const { error } = await supabase.from('study_materials').insert({
        class_id: materialClassId,
        title,
        description: description || null,
        file_url: materialUrl.trim(),
        uploaded_by: user.id
      });
      if (error) {
        setMaterialFeedback({ type: 'error', message: 'The study material could not be posted.' });
        return;
      }
      setMaterialTitle('');
      setMaterialDescription('');
      setMaterialUrl('');
      const refreshed = await refreshLiveMaterials();
      setMaterialFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Study material posted successfully.' : 'Study material posted, but the list could not be refreshed.'
      });
    } catch {
      setMaterialFeedback({ type: 'error', message: 'The study material could not be posted. Please try again.' });
    } finally {
      setMaterialSubmitting(false);
    }
  };

  const handlePostLiveAnnouncement = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticatedTeacher) return;
    const title = liveAnnouncementTitle.trim();
    const message = liveAnnouncementMessage.trim();
    if (!announcementClassId || !title || !message) {
      setLiveAnnouncementFeedback({ type: 'error', message: 'Choose an assigned batch and enter both a title and message.' });
      return;
    }
    setLiveAnnouncementSubmitting(true);
    setLiveAnnouncementFeedback(null);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setLiveAnnouncementFeedback({ type: 'error', message: 'Your session could not be verified. Sign in again and retry.' });
        return;
      }
      const { error } = await supabase.from('announcements').insert({
        title,
        message,
        class_id: announcementClassId,
        created_by: user.id
      });
      if (error) {
        setLiveAnnouncementFeedback({ type: 'error', message: 'The announcement could not be posted.' });
        return;
      }
      setLiveAnnouncementTitle('');
      setLiveAnnouncementMessage('');
      const refreshed = await refreshLiveAnnouncements();
      setLiveAnnouncementFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed ? 'Announcement posted successfully.' : 'Announcement posted, but the list could not be refreshed.'
      });
    } catch {
      setLiveAnnouncementFeedback({ type: 'error', message: 'The announcement could not be posted. Please try again.' });
    } finally {
      setLiveAnnouncementSubmitting(false);
    }
  };

  const navItems: { id: TeacherTab; label: string; icon: React.ReactNode }[] = [
    { id: 'batches', label: 'My Batches', icon: <Users className="w-4 h-4" /> },
    { id: 'students', label: 'Student Directory', icon: <Users className="w-4 h-4" /> },
    { id: 'attendance', label: 'Batch Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'assignments', label: 'Assignments & Notes', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'marks_entry', label: 'Marks Entry Sheet', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'timetable', label: 'Weekly Schedule', icon: <Calendar className="w-4 h-4" /> },
    { id: 'announcements', label: 'Broadcast Notices', icon: <Bell className="w-4 h-4" /> }
  ];

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgTitle.trim()) return;

    createAssignment({
      title: asgTitle.trim(),
      subject: asgSubject,
      dueDate: asgDueDate,
      description: asgDesc.trim() || 'Complete exercise questions from chapter study material.'
    });

    setNewAsgModalOpen(false);
    setAsgTitle('');
    setAsgDesc('');
  };

  const handleCreateNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim()) return;

    addNotice({
      title: noticeTitle.trim(),
      category: noticeCategory,
      content: noticeContent.trim() || 'Notice posted by subject mentor.'
    });

    setNewNoticeModalOpen(false);
    setNoticeTitle('');
    setNoticeContent('');
  };

  const handleSaveMarks = () => {
    showToast('Marks Saved', 'Evaluation sheet updated and synced to student report cards.');
  };

  return (
    <div className="min-h-screen workspace-mesh flex flex-col">
      
      {/* Demo Switcher Banner */}
      <div className="bg-slate-900 text-amber-300 px-4 py-2 text-xs flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>{isAuthenticatedTeacher ? `Faculty Portal · Signed in as: ${displayTeacherName}` : `Faculty Portal Demo · Signed in as: ${userSession.name} (${userSession.badgeTitle})`}</span>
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
        
        <DashboardSidebar items={navItems} active={activeTab} onSelect={setActiveTab} title="Faculty workspace" name={displayTeacherName} onLogout={() => { void logout(); navigate('/login'); }} />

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
              <span className="text-sm font-bold font-serif text-slate-900">{isAuthenticatedTeacher ? `Faculty Portal · ${displayTeacherName}` : 'Faculty Workspace'}</span>
            </div>
            <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
              Faculty
            </span>
          </div>

          {/* Breadcrumb Bar */}
          <div className="bg-white/75 backdrop-blur-xl border-b border-indigo-100 px-6 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Teacher Workspace / {navItems.find((n) => n.id === activeTab)?.label}</p>
              <h1 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <LiveSyncBadge live={isAuthenticatedTeacher} />
              {!isAuthenticatedTeacher && <button
                onClick={() => setNewAsgModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>New Assignment</span>
              </button>}
              {!isAuthenticatedTeacher && <button
                onClick={() => setNewNoticeModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5 text-amber-700" />
                <span>Post Notice</span>
              </button>}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">
            
            {/* 1. BATCHES */}
            {activeTab === 'batches' && isAuthenticatedTeacher && <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <KpiCard index={0} label="Assigned batches" value={classesLoading ? 'Loading…' : classesError ? 'Unavailable' : liveClasses.length} />
                <KpiCard index={1} label="Enrolled students" value={enrollmentsLoading ? 'Loading…' : enrollmentsError ? 'Unavailable' : liveEnrollments.length} />
                <KpiCard index={2} label="Assessments" value={assessmentsLoading ? 'Loading…' : assessmentsError ? 'Unavailable' : liveAssessments.length} />
              </div>
              <AssessmentTrend dates={liveAssessments.map(a => a.test_date)} loading={assessmentsLoading} error={assessmentsError} />
            </>}
            {activeTab === 'batches' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">My Assigned Batches</h2>
                    <p className="text-xs text-slate-500">Current classes assigned to your account</p>
                  </div>
                  {classesLoading || enrollmentsLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading assigned batches…</p>
                  ) : classesError || enrollmentsError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Assigned batches could not be loaded. Please try again later.</p>
                  ) : liveClasses.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No class batches assigned to your account yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {liveClasses.map((classRecord) => {
                        const studentCount = liveEnrollments.filter((enrollment) => enrollment.class_id === classRecord.id).length;
                        return (
                          <article key={classRecord.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                            <div>
                              <h3 className="text-base font-bold font-serif text-slate-900">
                                {classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}
                              </h3>
                              <p className="text-xs text-slate-500 mt-1">{studentCount} enrolled students</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button onClick={() => setActiveTab('students')} className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100">View Students</button>
                              <button onClick={() => setActiveTab('attendance')} className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100">Attendance Summary</button>
                              <button onClick={() => setActiveTab('marks_entry')} className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100">Assessments</button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        Board Year Focus
                      </span>
                      <span className="text-xs text-slate-500">25 / 25 Enrolled</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold font-serif text-slate-900">Class 10 Batch Alpha</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Mathematics & Integrated Science</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 text-slate-600">
                      <p>Time: <strong className="text-slate-800">04:30 PM – 07:30 PM (Mon–Fri)</strong></p>
                      <p>Avg Attendance: <strong className="text-emerald-700">94.8%</strong></p>
                      <p>Current Unit: Quadratic Equations & Circles</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('attendance')}
                      className="w-full py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Mark Today's Attendance
                    </button>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        Pre-Board
                      </span>
                      <span className="text-xs text-slate-500">24 / 25 Enrolled</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold font-serif text-slate-900">Class 9 Batch Beta</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Advanced Mathematics & Physics</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 text-slate-600">
                      <p>Time: <strong className="text-slate-800">04:45 PM – 07:15 PM (Mon–Fri)</strong></p>
                      <p>Avg Attendance: <strong className="text-emerald-700">92.1%</strong></p>
                      <p>Current Unit: Polynomials & Coordinate Geometry</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('students')}
                      className="w-full py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      View Student Roster
                    </button>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        Foundation
                      </span>
                      <span className="text-xs text-slate-500">23 / 25 Enrolled</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold font-serif text-slate-900">Class 8 Batch Alpha</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Middle School Mathematics</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1 text-slate-600">
                      <p>Time: <strong className="text-slate-800">05:00 PM – 07:00 PM (Alt Days)</strong></p>
                      <p>Avg Attendance: <strong className="text-emerald-700">95.4%</strong></p>
                      <p>Current Unit: Algebraic Expressions</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('marks_entry')}
                      className="w-full py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Enter Assessment Marks
                    </button>
                  </div>

                </div>
              </div>
              )
            )}

            {/* 2. STUDENT DIRECTORY */}
            {activeTab === 'students' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold font-serif text-slate-900">Enrolled Student Directory</h2>
                      <p className="text-xs text-slate-500">Students enrolled in your assigned batches</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search student or batch..."
                        value={studentSearch}
                        onChange={(event) => setStudentSearch(event.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                  {classesLoading || enrollmentsLoading || profilesLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading enrolled students…</p>
                  ) : classesError || enrollmentsError || profilesError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Student records could not be loaded. Please try again later.</p>
                  ) : filteredLiveStudents.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No enrolled students found.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="py-3 px-4">Student Name</th>
                            <th className="py-3 px-4">Batch</th>
                            <th className="py-3 px-4">Phone</th>
                            <th className="py-3 px-4">Enrolled</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredLiveStudents.map((student) => (
                            <tr key={student.enrollmentId} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-bold text-slate-900">{student.fullName}</td>
                              <td className="py-3 px-4 text-slate-600">{student.classNumber != null ? `Class ${student.classNumber} · ` : ''}{student.batchName || 'Batch not assigned'}</td>
                              <td className="py-3 px-4 text-slate-600">{student.phone || '—'}</td>
                              <td className="py-3 px-4 text-slate-600">{formatTeacherDate(student.enrolledAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Class 10 Batch Alpha Roster</h2>
                    <p className="text-xs text-slate-500">Total Enrolled: 10 Students in Demo Roster</p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search student or roll..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Roll No</th>
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Attendance Rate</th>
                        <th className="py-3 px-4">Avg Test Score</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono font-medium text-slate-700">{s.roll}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{s.name}</td>
                          <td className="py-3 px-4 tabular-nums font-semibold text-emerald-700">{s.attendance}%</td>
                          <td className="py-3 px-4 tabular-nums font-bold text-slate-800">{s.avgMarks}%</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                s.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {s.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => showToast('Parent Contacted', `Notification sent to parent of ${s.name}`)}
                              className="text-amber-700 hover:text-amber-800 font-medium"
                            >
                              Message Parent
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

            {/* 3. ATTENDANCE */}
            {activeTab === 'attendance' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Batch Attendance</h2>
                    <p className="text-xs text-slate-500">Record attendance for an assigned class and date</p>
                  </div>
                  {classesLoading ? (
                    <p role="status" className="py-4 text-center text-xs text-slate-500 loading-skeleton">Loading assigned batches…</p>
                  ) : classesError ? (
                    <p role="alert" className="py-4 text-center text-xs text-rose-700">Assigned batches could not be loaded.</p>
                  ) : liveClasses.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-500">No class batches assigned to your account yet.</p>
                  ) : (
                    <form onSubmit={handleSaveLiveAttendance} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="space-y-1 text-xs font-medium text-slate-700">
                          <span>Assigned Class</span>
                          <select value={attendanceClassId} onChange={(event) => { setAttendanceClassId(event.target.value); setAttendanceFeedback(null); }} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                            {liveClasses.map((classRecord) => (
                              <option key={classRecord.id} value={classRecord.id}>{classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}</option>
                            ))}
                          </select>
                        </label>
                        <label className="space-y-1 text-xs font-medium text-slate-700">
                          <span>Attendance Date</span>
                          <input type="date" required value={attendanceDate} onChange={(event) => { setAttendanceDate(event.target.value); setAttendanceFeedback(null); }} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                        </label>
                      </div>
                      {enrollmentsLoading || profilesLoading ? (
                        <p role="status" className="py-4 text-center text-xs text-slate-500 loading-skeleton">Loading enrolled students…</p>
                      ) : enrollmentsError || profilesError ? (
                        <p role="alert" className="py-4 text-center text-xs text-rose-700">The selected batch roster could not be loaded.</p>
                      ) : liveTeacherStudents.filter((student) => student.classId === attendanceClassId).length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-500">No students are enrolled in this batch.</p>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-slate-500">{attendanceRowsLoading ? 'Loading saved attendance…' : `Attendance for ${formatTeacherDate(attendanceDate)}`}</p>
                            <button type="button" disabled={attendanceRowsLoading || attendanceRowsError || attendanceSubmitting} onClick={() => {
                              const drafts: Record<string, 'Present' | 'Absent'> = {};
                              liveTeacherStudents.filter((student) => student.classId === attendanceClassId).forEach((student) => { drafts[student.id] = 'Present'; });
                              setAttendanceDrafts(drafts);
                            }} className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg">Mark All Present</button>
                          </div>
                          {attendanceRowsError ? (
                            <p role="alert" className="py-3 text-center text-xs text-rose-700">Saved attendance could not be loaded. Change the date or try again later.</p>
                          ) : attendanceRowsLoading ? (
                            <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading saved attendance…</p>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {liveTeacherStudents.filter((student) => student.classId === attendanceClassId).map((student) => {
                                const status = attendanceDrafts[student.id] ?? 'Absent';
                                return (
                                  <div key={student.enrollmentId} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                                    <div>
                                      <p className="text-xs font-bold text-slate-900">{student.fullName}</p>
                                      <p className="text-[11px] text-slate-500">{student.batchName || 'Batch not assigned'}</p>
                                    </div>
                                    <div className="flex gap-1">
                                      {(['Present', 'Absent'] as const).map((option) => (
                                        <button key={option} type="button" aria-pressed={status === option} disabled={attendanceSubmitting} onClick={() => setAttendanceDrafts((current) => ({ ...current, [student.id]: option }))} className={`px-2.5 py-1 text-[11px] font-semibold rounded-md disabled:opacity-50 ${status === option ? option === 'Present' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white' : 'bg-white border border-slate-300 text-slate-600'}`}>
                                          {option}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          <div className="flex flex-col items-start gap-2">
                            <button type="submit" disabled={attendanceSubmitting || attendanceRowsLoading || attendanceRowsError || enrollmentsLoading || profilesLoading} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">
                              {attendanceSubmitting ? 'Saving Attendance…' : 'Save Attendance'}
                            </button>
                            {attendanceFeedback && <p role={attendanceFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${attendanceFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>{attendanceFeedback.message}</p>}
                          </div>
                        </>
                      )}
                    </form>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">
                      Daily Attendance: Class 10 Batch Alpha
                    </h2>
                    <p className="text-xs text-slate-500">Session Date: {new Date().toISOString().split('T')[0]}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={markAllPresent}
                      className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Mark All Present
                    </button>
                    <button
                      onClick={() => showToast('Attendance Saved', 'Today’s batch attendance has been locked.')}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-sm"
                    >
                      Save & Sync Record
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {TEACHER_STUDENTS_LIST.map((student) => {
                    const status = teacherAttendance[student.id] || 'Present';
                    return (
                      <div
                        key={student.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">{student.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">Roll: {student.roll}</p>
                        </div>

                        <button
                          onClick={() => toggleAttendance(student.id)}
                          className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                            status === 'Present'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : status === 'Late'
                              ? 'bg-amber-500 text-white'
                              : 'bg-rose-600 text-white'
                          }`}
                        >
                          {status}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              )
            )}

            {/* 4. ASSIGNMENTS */}
            {activeTab === 'assignments' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Study Materials & Notes</h2>
                    <p className="text-xs text-slate-500">Post a resource link for one of your assigned batches</p>
                  </div>
                  <form onSubmit={handlePostLiveMaterial} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Post Study Material</h3>
                    <label className="block space-y-1 text-xs font-medium text-slate-700">
                      <span>Assigned Batch</span>
                      <select required value={materialClassId} onChange={(event) => setMaterialClassId(event.target.value)} disabled={classesLoading || classesError || materialSubmitting || liveClasses.length === 0} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                        <option value="">Select an assigned batch</option>
                        {liveClasses.map((classRecord) => <option key={classRecord.id} value={classRecord.id}>{classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}</option>)}
                      </select>
                    </label>
                    <input type="text" required value={materialTitle} onChange={(event) => setMaterialTitle(event.target.value)} placeholder="Material title" disabled={materialSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
                    <textarea rows={2} value={materialDescription} onChange={(event) => setMaterialDescription(event.target.value)} placeholder="Description (optional)" disabled={materialSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg resize-y" />
                    <input type="url" required value={materialUrl} onChange={(event) => setMaterialUrl(event.target.value)} placeholder="https://…" disabled={materialSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
                    <button type="submit" disabled={materialSubmitting || classesLoading || classesError || liveClasses.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">{materialSubmitting ? 'Posting…' : 'Post Material Link'}</button>
                    {materialFeedback && <p role={materialFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${materialFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>{materialFeedback.message}</p>}
                  </form>
                  {materialsLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading study materials…</p>
                  ) : materialsError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Study materials could not be loaded. Please try again later.</p>
                  ) : liveMaterials.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No study materials uploaded yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {liveMaterials.map((material) => (
                        <article key={material.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">{material.class_id ? 'Class Material' : 'General Resource'}</span>
                              <span className="text-[11px] text-slate-500">{formatTeacherDate(material.created_at)}</span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 break-words">{material.title}</h3>
                            {material.description && <p className="text-xs text-slate-600 break-words">{material.description}</p>}
                          </div>
                          {isSafeTeacherMaterialUrl(material.file_url) ? (
                            <a href={material.file_url} target="_blank" rel="noopener noreferrer" className="px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg shrink-0">Open Material</a>
                          ) : (
                            <button type="button" disabled className="px-3 py-2 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed shrink-0">Open Material</button>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Manage Batch Assignments</h2>
                    <p className="text-xs text-slate-500">Post new homework and review student submission counts</p>
                  </div>
                  <button
                    onClick={() => setNewAsgModalOpen(true)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Create Assignment</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {assignments.map((asg) => (
                    <div
                      key={asg.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                            {asg.subject}
                          </span>
                          <span className="text-xs text-slate-500">Due: {asg.dueDate}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">{asg.title}</h4>
                        <p className="text-xs text-slate-600 leading-snug">{asg.description}</p>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <button
                          onClick={() => showToast('Submissions Viewed', `Opening 22 submissions for "${asg.title}"`)}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          Review Submissions
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )
            )}

            {/* 5. MARKS ENTRY */}
            {activeTab === 'marks_entry' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Assessments & Marks</h2>
                    <p className="text-xs text-slate-500">Create an assessment and record marks for its enrolled students</p>
                  </div>
                  <form onSubmit={handleCreateLiveAssessment} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Create Assessment</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1 text-xs font-medium text-slate-700">
                        <span>Assigned Class</span>
                        <select required value={assessmentClassId} onChange={(event) => setAssessmentClassId(event.target.value)} disabled={classesLoading || classesError || assessmentSubmitting || liveClasses.length === 0} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                          <option value="">Select an assigned class</option>
                          {liveClasses.map((classRecord) => <option key={classRecord.id} value={classRecord.id}>{classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}</option>)}
                        </select>
                      </label>
                      <input type="text" required value={assessmentSubject} onChange={(event) => setAssessmentSubject(event.target.value)} placeholder="Subject" disabled={assessmentSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
                      <input type="text" required value={assessmentTitle} onChange={(event) => setAssessmentTitle(event.target.value)} placeholder="Assessment title" disabled={assessmentSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
                      <label className="space-y-1 text-xs font-medium text-slate-700 sm:col-span-2">
                        <span>Instructions (optional)</span>
                        <textarea rows={3} value={assessmentInstructions} onChange={(event) => setAssessmentInstructions(event.target.value)} placeholder="Homework questions or assignment instructions" disabled={assessmentSubmitting} className="w-full px-3 py-2 border border-slate-300 rounded-lg resize-y" />
                      </label>
                      <label className="space-y-1 text-xs font-medium text-slate-700 sm:col-span-2">
                        <span>Reference Link (optional)</span>
                        <input type="url" value={assessmentMaterialUrl} onChange={(event) => setAssessmentMaterialUrl(event.target.value)} placeholder="https://…" disabled={assessmentSubmitting} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                      </label>
                      <label className="space-y-1 text-xs font-medium text-slate-700">
                        <span>Test Date</span>
                        <input type="date" required value={assessmentTestDate} onChange={(event) => setAssessmentTestDate(event.target.value)} disabled={assessmentSubmitting} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                      </label>
                      <label className="space-y-1 text-xs font-medium text-slate-700">
                        <span>Maximum Marks</span>
                        <input type="number" required min="0.01" step="any" value={assessmentMaxMarks} onChange={(event) => setAssessmentMaxMarks(event.target.value)} disabled={assessmentSubmitting} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
                      </label>
                    </div>
                    <button type="submit" disabled={assessmentSubmitting || classesLoading || classesError || liveClasses.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">{assessmentSubmitting ? 'Creating…' : 'Create Assessment'}</button>
                    {assessmentFeedback && <p role={assessmentFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${assessmentFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>{assessmentFeedback.message}</p>}
                  </form>

                  {classesLoading || assessmentsLoading ? (
                    <p role="status" className="text-xs text-slate-500 loading-skeleton">Loading assigned assessments…</p>
                  ) : classesError || assessmentsError ? (
                    <p role="alert" className="text-xs text-rose-700">Assessments could not be loaded. Please try again later.</p>
                  ) : liveAssessments.length === 0 ? (
                    <p className="text-xs text-slate-500">No assessments created for your assigned classes yet.</p>
                  ) : (
                    <label className="block space-y-1 text-xs font-medium text-slate-700">
                      <span>Select Assessment</span>
                      <select value={selectedAssessmentId} onChange={(event) => { setSelectedAssessmentId(event.target.value); setMarksFeedback(null); }} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                        {liveAssessments.map((assessment) => {
                          const classRecord = liveClasses.find((candidate) => candidate.id === assessment.class_id);
                          return <option key={assessment.id} value={assessment.id}>{assessment.subject || 'Assessment'} · {assessment.title} · {classRecord?.batch_name || 'Batch'}</option>;
                        })}
                      </select>
                    </label>
                  )}

                  {(() => {
                    const selectedAssessment = liveAssessments.find((assessment) => assessment.id === selectedAssessmentId);
                    if (!selectedAssessment) return null;
                    const classRecord = liveClasses.find((candidate) => candidate.id === selectedAssessment.class_id);
                    return (
                      <section className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2" aria-label="Selected assessment details">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{selectedAssessment.subject || 'Assessment'}</span>
                          <span>·</span>
                          <span>{classRecord?.class_number != null ? `Class ${classRecord.class_number} · ` : ''}{classRecord?.batch_name || 'Batch'}</span>
                          <span>·</span>
                          <span>{formatTeacherDate(selectedAssessment.test_date)}</span>
                          <span>·</span>
                          <span>Maximum marks: {selectedAssessment.max_marks ?? '—'}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{selectedAssessment.title}</h3>
                        {selectedAssessment.instructions && <p className="text-xs text-slate-600 whitespace-pre-wrap">{selectedAssessment.instructions}</p>}
                        {isSafeTeacherMaterialUrl(selectedAssessment.material_url) && (
                          <a href={selectedAssessment.material_url} target="_blank" rel="noopener noreferrer" className="inline-flex text-xs font-semibold text-amber-800 hover:text-amber-900">Open Reference Link</a>
                        )}
                      </section>
                    );
                  })()}

                  {selectedAssessmentId && (() => {
                    const selectedAssessment = liveAssessments.find((assessment) => assessment.id === selectedAssessmentId);
                    const roster = liveTeacherStudents.filter((student) => student.classId === selectedAssessment?.class_id);
                    if (!selectedAssessment) return null;
                    return (
                      <form onSubmit={handleSaveLiveMarks} className="space-y-4">
                        {marksLoading || profilesLoading || enrollmentsLoading ? (
                          <p role="status" className="py-5 text-center text-xs text-slate-500 loading-skeleton">Loading students and saved marks…</p>
                        ) : marksError || profilesError || enrollmentsError ? (
                          <p role="alert" className="py-5 text-center text-xs text-rose-700">The assessment roster or saved marks could not be loaded.</p>
                        ) : roster.length === 0 ? (
                          <p className="py-5 text-center text-xs text-slate-500">No students are enrolled in this assessment’s class.</p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                                <tr><th className="py-3 px-4">Student</th><th className="py-3 px-4">Marks / {selectedAssessment.max_marks ?? '—'}</th><th className="py-3 px-4">Percentage</th></tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {roster.map((student) => {
                                  const rawValue = marksDrafts[student.id] ?? '';
                                  const numericValue = rawValue.trim() === '' ? null : Number(rawValue);
                                  const percentage = numericValue != null && selectedAssessment.max_marks != null && selectedAssessment.max_marks > 0 && Number.isFinite(numericValue)
                                    ? `${((numericValue / selectedAssessment.max_marks) * 100).toFixed(1)}%`
                                    : '—';
                                  return (
                                    <tr key={student.id}>
                                      <td className="py-3 px-4 font-semibold text-slate-900">{student.fullName}</td>
                                      <td className="py-3 px-4">
                                        <input type="number" min={0} max={selectedAssessment.max_marks ?? undefined} step="any" required value={rawValue} onChange={(event) => { setMarksDrafts((current) => ({ ...current, [student.id]: event.target.value })); setMarksFeedback(null); }} disabled={marksSubmitting} className="w-28 px-2 py-1.5 text-xs border border-slate-300 rounded-md" />
                                      </td>
                                      <td className="py-3 px-4 font-semibold text-slate-700">{percentage}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                        <div className="flex flex-col items-start gap-2">
                          <button type="submit" disabled={marksSubmitting || marksLoading || marksError || profilesLoading || profilesError || enrollmentsLoading || enrollmentsError || roster.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">{marksSubmitting ? 'Saving Marks…' : 'Save Marks'}</button>
                          {marksFeedback && <p role={marksFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${marksFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>{marksFeedback.message}</p>}
                        </div>
                      </form>
                    );
                  })()}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">
                      Marks Entry: Periodic Assessment - 3 (Max Marks: 40)
                    </h2>
                    <p className="text-xs text-slate-500">Class 10 · Mathematics · Evaluation Sheet</p>
                  </div>
                  <button
                    onClick={handleSaveMarks}
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-sm self-start"
                  >
                    Save & Publish Results
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-3 px-4">Roll No</th>
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Marks Obtained (/40)</th>
                        <th className="py-3 px-4">Percentage</th>
                        <th className="py-3 px-4 text-right">Grade Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {TEACHER_STUDENTS_LIST.map((student) => {
                        const score = marksState[student.id] ?? 35;
                        const pct = ((score / 40) * 100).toFixed(1);
                        return (
                          <tr key={student.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-mono font-medium text-slate-700">{student.roll}</td>
                            <td className="py-3 px-4 font-bold text-slate-900">{student.name}</td>
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min={0}
                                max={40}
                                value={score}
                                onChange={(e) => {
                                  const val = Math.min(40, Math.max(0, parseInt(e.target.value) || 0));
                                  setMarksState({ ...marksState, [student.id]: val });
                                }}
                                className="w-20 px-2 py-1 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-amber-500"
                              />
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-700 tabular-nums">{pct}%</td>
                            <td className="py-3 px-4 text-right">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                  Number(pct) >= 90
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : Number(pct) >= 75
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {Number(pct) >= 90 ? 'Grade A1' : Number(pct) >= 75 ? 'Grade A2' : 'Grade B1'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              )
            )}

            {/* 6. TIMETABLE */}
            {activeTab === 'timetable' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-sm">
                  <h2 className="text-lg font-bold font-serif text-slate-900">Faculty Teaching Timetable</h2>
                  <p className="text-xs text-slate-600">A live timetable has not been published yet.</p>
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold font-serif text-slate-900">Faculty Teaching Timetable</h2>
                  <p className="text-xs text-slate-500">Weekly assigned lecture periods and doubt clinic pods</p>
                </div>

                <div className="space-y-3">
                  {DEMO_TIMETABLE.slice(0, 6).map((slot, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">{slot.day}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-xs font-mono text-slate-600">{slot.time}</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800 mt-0.5">{slot.subject}</p>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-1 rounded border border-slate-200">
                        {slot.room}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              )
            )}

            {/* 7. ANNOUNCEMENTS */}
            {activeTab === 'announcements' && (
              isAuthenticatedTeacher ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Announcements & Circulars</h2>
                    <p className="text-xs text-slate-500">Post an announcement to one of your assigned batches</p>
                  </div>
                  <form onSubmit={handlePostLiveAnnouncement} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Post Batch Announcement</h3>
                    <label className="block space-y-1 text-xs font-medium text-slate-700">
                      <span>Assigned Batch</span>
                      <select required value={announcementClassId} onChange={(event) => setAnnouncementClassId(event.target.value)} disabled={classesLoading || classesError || liveAnnouncementSubmitting || liveClasses.length === 0} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                        <option value="">Select an assigned batch</option>
                        {liveClasses.map((classRecord) => <option key={classRecord.id} value={classRecord.id}>{classRecord.class_number != null ? `Class ${classRecord.class_number}` : 'Class'} · {classRecord.batch_name || 'Unnamed batch'}</option>)}
                      </select>
                    </label>
                    <input type="text" required value={liveAnnouncementTitle} onChange={(event) => setLiveAnnouncementTitle(event.target.value)} placeholder="Announcement title" disabled={liveAnnouncementSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
                    <textarea rows={3} required value={liveAnnouncementMessage} onChange={(event) => setLiveAnnouncementMessage(event.target.value)} placeholder="Announcement message" disabled={liveAnnouncementSubmitting} className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg resize-y" />
                    <button type="submit" disabled={liveAnnouncementSubmitting || classesLoading || classesError || liveClasses.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg">{liveAnnouncementSubmitting ? 'Posting…' : 'Post Announcement'}</button>
                    {liveAnnouncementFeedback && <p role={liveAnnouncementFeedback.type === 'error' ? 'alert' : 'status'} className={`text-xs ${liveAnnouncementFeedback.type === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>{liveAnnouncementFeedback.message}</p>}
                  </form>
                  {announcementsLoading ? (
                    <p role="status" className="py-6 text-center text-xs text-slate-500 loading-skeleton">Loading announcements…</p>
                  ) : announcementsError ? (
                    <p role="alert" className="py-6 text-center text-xs text-rose-700">Announcements could not be loaded. Please try again later.</p>
                  ) : liveAnnouncements.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">No announcements posted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {liveAnnouncements.map((announcement) => (
                        <article key={announcement.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-bold text-amber-800">{announcement.class_id ? 'Class Notice' : 'General'}</span>
                            <span className="text-slate-500">{formatTeacherDate(announcement.created_at)}</span>
                          </div>
                          <h3 className="text-sm font-bold text-slate-900">{announcement.title}</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">{announcement.message}</p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-slate-900">Announcements & Circulars</h2>
                    <p className="text-xs text-slate-500">Broadcast updates to student boards and parents</p>
                  </div>
                  <button
                    onClick={() => setNewNoticeModalOpen(true)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Broadcast New Notice</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {notices.map((n) => (
                    <div key={n.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-amber-800">{n.category}</span>
                        <span className="text-slate-500">{n.date}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{n.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
              )
            )}

          </div>

        </main>

      </div>

      {/* New Assignment Modal */}
      {newAsgModalOpen && !isAuthenticatedTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-slate-900">Create New Assignment</h3>
              <button onClick={() => setNewAsgModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Assignment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quadratic Formula & Word Problems Drill"
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Subject</label>
                  <select
                    value={asgSubject}
                    onChange={(e) => setAsgSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                    <option value="English">English</option>
                    <option value="Social Science">Social Science</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Due Date</label>
                  <input
                    type="date"
                    required
                    value={asgDueDate}
                    onChange={(e) => setAsgDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Instructions / Problem Numbers</label>
                <textarea
                  rows={3}
                  placeholder="Provide instructions or chapter reference questions..."
                  value={asgDesc}
                  onChange={(e) => setAsgDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewAsgModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm"
                >
                  Post Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Notice Modal */}
      {newNoticeModalOpen && !isAuthenticatedTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-slate-900">Broadcast Notice to Students</h3>
              <button onClick={() => setNewNoticeModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Notice Heading</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Extra Doubt Clinic on Saturday"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={noticeCategory}
                  onChange={(e) => setNoticeCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Academic">Academic</option>
                  <option value="Exam">Exam</option>
                  <option value="Holiday">Holiday</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Message Content</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Type the announcement details..."
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewNoticeModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm"
                >
                  Broadcast Notice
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
              <span className="font-bold font-serif text-slate-900">Faculty Navigation</span>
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
