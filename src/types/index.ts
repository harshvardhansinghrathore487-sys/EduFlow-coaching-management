export type UserRole = 'student' | 'teacher' | 'admin' | 'guest';

export interface CourseDetail {
  id: string;
  grade: number; // 6, 7, 8, 9, 10
  title: string;
  subtitle: string;
  tagline: string;
  subjects: {
    name: string;
    description: string;
    keyTopics: string[];
    weeklyHours: string;
  }[];
  batchTimings: string[];
  batchSize: string;
  keyHighlights: string[];
  focusArea: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  subject: string;
  experience: string;
  qualification: string;
  bio: string;
  classesTaught: string[];
}

export interface AdmissionEnquiry {
  id: string;
  studentName: string;
  parentName: string;
  targetClass: string;
  phone: string;
  email: string;
  preferredBatch: string;
  message: string;
  submittedAt: string;
  status: 'New' | 'Contacted' | 'Counseling Scheduled' | 'Enrolled';
  notes?: string;
}

export interface StudentProfile {
  id: string;
  rollNumber: string;
  name: string;
  enrolledClass: string;
  section: string;
  batchTime: string;
  parentName: string;
  parentContact: string;
  studentEmail: string;
  enrollmentDate: string;
  attendanceRate: number;
}

export interface AttendanceRecord {
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Holiday';
  subject?: string;
  topic?: string;
}

export interface UpcomingTest {
  id: string;
  title: string;
  subject: string;
  date: string;
  time: string;
  totalMarks: number;
  syllabus: string;
  duration: string;
}

export interface TestResult {
  id: string;
  testTitle: string;
  subject: string;
  date: string;
  marksObtained: number;
  totalMarks: number;
  classAverage: number;
  highestMarks: number;
  remarks: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  date: string;
  category: 'Exam' | 'Academic' | 'Holiday' | 'General';
  content: string;
  important?: boolean;
}

export interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  assignedDate: string;
  dueDate: string;
  status: 'Pending' | 'Submitted' | 'Evaluated';
  score?: string;
  description: string;
}

export interface StudyMaterialItem {
  id: string;
  title: string;
  subject: string;
  grade: string;
  fileSize: string;
  topic: string;
  type: 'PDF Notes' | 'Worksheet' | 'Sample Paper';
}

export interface TimetableSlot {
  day: string;
  time: string;
  subject: string;
  faculty: string;
  room: string;
}

export interface FeeRecord {
  term: string;
  dueDate: string;
  amount: string;
  status: 'Paid' | 'Pending' | 'Upcoming';
  receiptNo?: string;
  paidDate?: string;
}
