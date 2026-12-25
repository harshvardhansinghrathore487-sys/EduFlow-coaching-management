import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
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
    <div className="min-h-screen bg-slate-100 flex flex-col">
      
      {/* Demo Switcher Banner */}
      <div className="bg-slate-900 text-amber-300 px-4 py-2 text-xs flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Faculty Portal Demo · Signed in as: {userSession.name} ({userSession.badgeTitle})</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="hover:text-white underline text-[11px]">
            Switch Role
          </button>
          <span>·</span>
          <button onClick={() => navigate('/')} className="hover:text-white underline text-[11px]">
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
                <p className="text-sm font-bold text-slate-900 font-serif">Faculty Portal</p>
              </div>
            </div>

            <div className="mt-4 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <p className="text-xs font-bold text-slate-900">{userSession.name}</p>
              <p className="text-[11px] text-slate-500">Department: Mathematics</p>
              <p className="text-[11px] text-amber-700 font-medium mt-1">3 Active Batches · 72 Students</p>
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
              <span className="text-sm font-bold font-serif text-slate-900">Faculty Workspace</span>
            </div>
            <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
              Faculty
            </span>
          </div>

          {/* Breadcrumb Bar */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Teacher Workspace / {navItems.find((n) => n.id === activeTab)?.label}</p>
              <h1 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <button
                onClick={() => setNewAsgModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>New Assignment</span>
              </button>
              <button
                onClick={() => setNewNoticeModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5 text-amber-700" />
                <span>Post Notice</span>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">
            
            {/* 1. BATCHES */}
            {activeTab === 'batches' && (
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
            )}

            {/* 2. STUDENT DIRECTORY */}
            {activeTab === 'students' && (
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
            )}

            {/* 3. ATTENDANCE */}
            {activeTab === 'attendance' && (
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
            )}

            {/* 4. ASSIGNMENTS */}
            {activeTab === 'assignments' && (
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
            )}

            {/* 5. MARKS ENTRY */}
            {activeTab === 'marks_entry' && (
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
            )}

            {/* 6. TIMETABLE */}
            {activeTab === 'timetable' && (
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
            )}

            {/* 7. ANNOUNCEMENTS */}
            {activeTab === 'announcements' && (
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
            )}

          </div>

        </main>

      </div>

      {/* New Assignment Modal */}
      {newAsgModalOpen && (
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
      {newNoticeModalOpen && (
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
