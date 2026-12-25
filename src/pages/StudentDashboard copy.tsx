import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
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

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    userSession,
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
    <div className="min-h-screen bg-slate-100 flex flex-col">
      
      {/* Top Banner Notice for Fictional Demo */}
      <div className="bg-slate-900 text-amber-300 px-4 py-2 text-xs flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Student Portal Demo · Active Student: {studentProfile.name} ({studentProfile.enrolledClass})</span>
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
          <span>·</span>
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="text-rose-300 hover:text-rose-200 underline text-[11px] font-semibold flex items-center gap-1"
          >
            <LogOut className="w-3 h-3" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar Desktop */}
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-serif text-lg font-bold">
                ✦
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">EduFlow</p>
                <p className="text-sm font-bold text-slate-900 font-serif">Student Portal</p>
              </div>
            </div>
            
            <div className="mt-4 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <p className="text-xs font-bold text-slate-900">{studentProfile.name}</p>
              <p className="text-[11px] text-slate-500">{studentProfile.enrolledClass} · {studentProfile.section}</p>
              <p className="text-[11px] text-amber-700 font-medium mt-1">Roll No: {studentProfile.rollNumber}</p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out to Guest</span>
            </button>
          </div>
        </aside>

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
              {studentProfile.rollNumber}
            </span>
          </div>

          {/* Tab Header Breadcrumb */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Student Workspace / {navItems.find((n) => n.id === activeTab)?.label}</p>
              <h1 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
              <span>Attendance: <strong className="text-emerald-700">{studentProfile.attendanceRate}%</strong></span>
              <span>·</span>
              <span>Batch: <strong className="text-slate-900">{studentProfile.batchTime}</strong></span>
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
                    <p className="text-2xl font-bold font-serif text-emerald-700 tabular-nums">{studentProfile.attendanceRate}%</p>
                    <p className="text-[11px] text-slate-400">Regular attendance record</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Upcoming Test</p>
                    <p className="text-base font-bold font-serif text-slate-900 truncate">Math Assessment 3</p>
                    <p className="text-[11px] text-amber-700 font-medium">In 3 Days (Sep 28)</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Pending Assignment</p>
                    <p className="text-2xl font-bold font-serif text-amber-600 tabular-nums">
                      {assignments.filter((a) => a.status === 'Pending').length}
                    </p>
                    <p className="text-[11px] text-slate-400">Due by end of week</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                    <p className="text-xs font-medium text-slate-500">Latest Test Score</p>
                    <p className="text-2xl font-bold font-serif text-slate-900 tabular-nums">38 / 40</p>
                    <p className="text-[11px] text-emerald-700 font-medium">95.0% (Class Avg: 78.5%)</p>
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

                    {/* Pending Homework Quick Action */}
                    <div className="pt-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                        Active Assignment Due
                      </h4>
                      {assignments.filter((a) => a.status === 'Pending').slice(0, 1).map((asg) => (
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
                      {notices.slice(0, 3).map((notice) => (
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
                <div>
                  <div className="text-xs text-amber-700 font-semibold mb-1">
                    Enrolled Batch: {studentProfile.section}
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
              </div>
            )}

            {/* 3. ATTENDANCE */}
            {activeTab === 'attendance' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold font-serif text-slate-900">Attendance Log</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Overall Attendance Rate: <strong className="text-emerald-700">{studentProfile.attendanceRate}%</strong> (Satisfactory requirement: $\ge 85\%$)
                    </p>
                  </div>
                  <button
                    onClick={handleLeaveRequest}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors self-start"
                  >
                    Submit Leave Note
                  </button>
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
                      {DEMO_ATTENDANCE_HISTORY.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-mono font-medium text-slate-900">{row.date}</td>
                          <td className="py-3 px-4 font-semibold text-slate-800">{row.subject}</td>
                          <td className="py-3 px-4 text-slate-600">{row.topic}</td>
                          <td className="py-3 px-4 text-right">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                row.status === 'Present'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : row.status === 'Late'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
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
                  {DEMO_UPCOMING_TESTS.map((test) => (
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
                  {notices.map((n) => (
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
                  {assignments.map((asg) => (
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
                  {DEMO_STUDY_MATERIALS.map((mat) => (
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
                  ))}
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
                  {DEMO_TEST_RESULTS.map((res) => (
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
                    Standard schedule for Class 10 Batch Alpha (Evening Session).
                  </p>
                </div>

                <div className="overflow-x-auto">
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
                </div>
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
                  {DEMO_FEE_RECORDS.map((fee, idx) => (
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
                      <p className="font-bold text-slate-900 mt-0.5">{studentProfile.name}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Student Roll ID</span>
                      <p className="font-bold font-mono text-slate-900 mt-0.5">{studentProfile.rollNumber}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Enrolled Grade</span>
                      <p className="font-bold text-slate-900 mt-0.5">{studentProfile.enrolledClass}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Section & Batch</span>
                      <p className="font-bold text-slate-900 mt-0.5">{studentProfile.section}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Parent / Guardian</span>
                      <p className="font-bold text-slate-900 mt-0.5">{studentProfile.parentName}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Parent Phone</span>
                      <p className="font-bold text-slate-900 mt-0.5">{studentProfile.parentContact}</p>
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
            <div className="pt-3 border-t border-slate-100">
              <button
                onClick={async () => {
                  setSidebarOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Portal</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
