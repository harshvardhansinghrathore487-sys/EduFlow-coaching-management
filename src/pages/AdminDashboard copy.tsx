import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AdmissionEnquiry } from '../types';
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
import { FACULTY_DATA, COURSES_DATA, DEMO_FEE_RECORDS } from '../data/syntheticData';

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
    logout,
    enquiries,
    updateEnquiryStatus,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState<string>('All');
  const [enquirySearch, setEnquirySearch] = useState('');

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
    <div className="min-h-screen bg-slate-100 flex flex-col">
      
      {/* Switcher Banner */}
      <div className="bg-slate-900 text-amber-300 px-4 py-2 text-xs flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Admin Portal Demo · Dean Office Oversight · Session 2026–27</span>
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
        
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-serif text-lg font-bold">
                ✦
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">EduFlow</p>
                <p className="text-sm font-bold text-slate-900 font-serif">Dean Administration</p>
              </div>
            </div>

            <div className="mt-4 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <p className="text-xs font-bold text-slate-900">Administrator Console</p>
              <p className="text-[11px] text-slate-500">Campus: Vidya Vihar Central</p>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">Status: Systems Active</p>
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
                {item.id === 'enquiries' && (
                  <span className="ml-auto bg-amber-400 text-slate-950 font-bold px-1.5 py-0.5 rounded text-[10px]">
                    {enquiries.filter((e) => e.status === 'New').length}
                  </span>
                )}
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
              <span className="text-sm font-bold font-serif text-slate-900">Admin Console</span>
            </div>
            <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Dean Office
            </span>
          </div>

          {/* Breadcrumb Header */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Administration / {navItems.find((n) => n.id === activeTab)?.label}</p>
              <h1 className="text-xl font-bold font-serif text-slate-900 mt-0.5">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <button
                onClick={() => setAddStudentModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Enroll New Student</span>
              </button>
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
            )}

            {/* 2. ENQUIRIES CRM */}
            {activeTab === 'enquiries' && (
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
            )}

            {/* 3. STUDENTS DIRECTORY */}
            {activeTab === 'students' && (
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
            )}

            {/* 4. FACULTY */}
            {activeTab === 'faculty' && (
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
            )}

            {/* 5. BATCHES */}
            {activeTab === 'batches' && (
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
            )}

            {/* 6. FEE AUDIT */}
            {activeTab === 'fee_audit' && (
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
            )}

            {/* 7. ANALYTICS */}
            {activeTab === 'analytics' && (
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
            )}

          </div>

        </main>

      </div>

      {/* Enroll Student Modal */}
      {addStudentModalOpen && (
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
