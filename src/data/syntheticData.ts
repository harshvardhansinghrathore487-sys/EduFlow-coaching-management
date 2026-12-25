import {
  AdmissionEnquiry,
  AssignmentItem,
  AttendanceRecord,
  CourseDetail,
  FeeRecord,
  FacultyMember,
  NoticeItem,
  StudentProfile,
  StudyMaterialItem,
  TestResult,
  TimetableSlot,
  UpcomingTest
} from '../types';

/** Synthetic-only fixtures. Contact values use reserved example domains/numbers. */
export const COURSES_DATA: CourseDetail[] = [6, 7, 8, 9, 10].map((grade) => ({
  id: `class-${grade}-demo`,
  grade,
  title: `Class ${grade} Demo Program`,
  subtitle: 'Illustrative coaching program for the GCC interface preview',
  tagline: 'Synthetic course content for local interface demonstrations',
  focusArea: 'Foundational concepts, guided practice, and revision',
  batchSize: 'Demo capacity: 20 students',
  batchTimings: ['Morning: 8:00 AM – 9:00 AM', 'Evening: 4:00 PM – 5:00 PM'],
  keyHighlights: [
    'Sample concept lessons',
    'Illustrative practice activities',
    'Demo progress reviews'
  ],
  subjects: [
    {
      name: 'Mathematics',
      description: 'Synthetic mathematics course description.',
      keyTopics: ['Number Sense', 'Geometry', 'Problem Solving'],
      weeklyHours: '4 demo hours / week'
    },
    {
      name: 'Science',
      description: 'Synthetic science course description.',
      keyTopics: ['Observation', 'Materials', 'Living Systems'],
      weeklyHours: '4 demo hours / week'
    },
    {
      name: 'English',
      description: 'Synthetic language course description.',
      keyTopics: ['Reading', 'Grammar', 'Writing'],
      weeklyHours: '2 demo hours / week'
    },
    {
      name: 'Social Science',
      description: 'Synthetic social science course description.',
      keyTopics: ['History', 'Geography', 'Civics'],
      weeklyHours: '2 demo hours / week'
    }
  ]
}));

export const FACULTY_DATA: FacultyMember[] = [
  {
    id: 'DEMO-FACULTY-01',
    name: 'Demo Faculty 01',
    role: 'Demo Mathematics Mentor',
    subject: 'Mathematics',
    experience: 'Demo experience',
    qualification: 'Demo qualification',
    bio: 'Fictional faculty profile for previewing the GCC interface.',
    classesTaught: ['Class 8 Demo', 'Class 9 Demo', 'Class 10 Demo']
  },
  {
    id: 'DEMO-FACULTY-02',
    name: 'Demo Faculty 02',
    role: 'Demo Science Mentor',
    subject: 'Science',
    experience: 'Demo experience',
    qualification: 'Demo qualification',
    bio: 'Fictional faculty profile for previewing the GCC interface.',
    classesTaught: ['Class 6 Demo', 'Class 7 Demo', 'Class 8 Demo']
  },
  {
    id: 'DEMO-FACULTY-03',
    name: 'Demo Faculty 03',
    role: 'Demo English Mentor',
    subject: 'English',
    experience: 'Demo experience',
    qualification: 'Demo qualification',
    bio: 'Fictional faculty profile for previewing the GCC interface.',
    classesTaught: ['Class 6 Demo', 'Class 9 Demo', 'Class 10 Demo']
  }
];

export const INITIAL_ENQUIRIES: AdmissionEnquiry[] = [
  {
    id: 'DEMO-ENQUIRY-01',
    studentName: 'Demo Student 01',
    parentName: 'Demo Guardian 01',
    targetClass: 'Class 8',
    phone: '+1-202-555-0101',
    email: 'student01@example.invalid',
    preferredBatch: 'Evening Demo Batch',
    message: 'Synthetic enquiry for interface preview.',
    submittedAt: '2026-10-01 10:00',
    status: 'New'
  },
  {
    id: 'DEMO-ENQUIRY-02',
    studentName: 'Demo Student 02',
    parentName: 'Demo Guardian 02',
    targetClass: 'Class 10',
    phone: '+1-202-555-0102',
    email: 'student02@example.invalid',
    preferredBatch: 'Morning Demo Batch',
    message: 'Synthetic enquiry for interface preview.',
    submittedAt: '2026-10-02 11:30',
    status: 'Contacted',
    notes: 'Demo follow-up note.'
  }
];

export const DEMO_STUDENT_PROFILE: StudentProfile = {
  id: 'DEMO-STUDENT-01',
  rollNumber: 'DEMO-ROLL-01',
  name: 'Demo Student 01',
  enrolledClass: 'Class 10',
  section: 'Demo Batch Alpha',
  batchTime: '4:00 PM – 5:00 PM',
  parentName: 'Demo Guardian 01',
  parentContact: '+1-202-555-0101',
  studentEmail: 'student01@example.invalid',
  enrollmentDate: '2026-07-01',
  attendanceRate: 92
};

export const DEMO_ATTENDANCE_HISTORY: AttendanceRecord[] = [
  { date: '2026-10-01', status: 'Present', subject: 'Mathematics', topic: 'Demo topic 01' },
  { date: '2026-10-02', status: 'Late', subject: 'Science', topic: 'Demo topic 02' },
  { date: '2026-10-03', status: 'Absent', subject: 'English', topic: 'Demo topic 03' },
  { date: '2026-10-04', status: 'Holiday', subject: 'Social Science', topic: 'Demo day' }
];

export const DEMO_UPCOMING_TESTS: UpcomingTest[] = [
  {
    id: 'DEMO-TEST-01',
    title: 'Demo Mathematics Checkpoint',
    subject: 'Mathematics',
    date: '2026-11-05',
    time: '10:00 AM',
    totalMarks: 50,
    syllabus: 'Synthetic sample topics for interface preview.',
    duration: '60 minutes'
  },
  {
    id: 'DEMO-TEST-02',
    title: 'Demo Science Checkpoint',
    subject: 'Science',
    date: '2026-11-12',
    time: '10:00 AM',
    totalMarks: 40,
    syllabus: 'Synthetic sample topics for interface preview.',
    duration: '45 minutes'
  }
];

export const DEMO_TEST_RESULTS: TestResult[] = [
  {
    id: 'DEMO-RESULT-01',
    testTitle: 'Demo Mathematics Checkpoint',
    subject: 'Mathematics',
    date: '2026-09-20',
    marksObtained: 42,
    totalMarks: 50,
    classAverage: 36,
    highestMarks: 48,
    remarks: 'Synthetic feedback for interface preview.'
  },
  {
    id: 'DEMO-RESULT-02',
    testTitle: 'Demo Science Checkpoint',
    subject: 'Science',
    date: '2026-09-25',
    marksObtained: 34,
    totalMarks: 40,
    classAverage: 30,
    highestMarks: 39,
    remarks: 'Synthetic feedback for interface preview.'
  }
];

export const DEMO_NOTICES: NoticeItem[] = [
  {
    id: 'DEMO-NOTICE-01',
    title: 'Demo Revision Session',
    date: '2026-10-10',
    category: 'Academic',
    content: 'Synthetic announcement for previewing the student notice board.',
    important: true
  },
  {
    id: 'DEMO-NOTICE-02',
    title: 'Demo Schedule Reminder',
    date: '2026-10-12',
    category: 'General',
    content: 'Synthetic announcement for previewing the student notice board.'
  }
];

export const DEMO_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'DEMO-ASG-01',
    title: 'Demo Practice Set 01',
    subject: 'Mathematics',
    assignedDate: '2026-10-01',
    dueDate: '2026-10-20',
    status: 'Pending',
    description: 'Synthetic assignment description for interface preview.'
  },
  {
    id: 'DEMO-ASG-02',
    title: 'Demo Worksheet 02',
    subject: 'Science',
    assignedDate: '2026-10-03',
    dueDate: '2026-10-22',
    status: 'Evaluated',
    score: 'Demo score: 18/20',
    description: 'Synthetic assignment description for interface preview.'
  }
];

export const DEMO_STUDY_MATERIALS: StudyMaterialItem[] = [
  {
    id: 'DEMO-MATERIAL-01',
    title: 'Demo Mathematics Notes',
    subject: 'Mathematics',
    grade: 'Class 10',
    fileSize: 'Demo file',
    topic: 'Synthetic sample topic',
    type: 'PDF Notes'
  },
  {
    id: 'DEMO-MATERIAL-02',
    title: 'Demo Science Worksheet',
    subject: 'Science',
    grade: 'Class 10',
    fileSize: 'Demo file',
    topic: 'Synthetic sample topic',
    type: 'Worksheet'
  },
  {
    id: 'DEMO-MATERIAL-03',
    title: 'Demo Sample Paper',
    subject: 'English',
    grade: 'Class 10',
    fileSize: 'Demo file',
    topic: 'Synthetic sample topic',
    type: 'Sample Paper'
  }
];

export const DEMO_TIMETABLE: TimetableSlot[] = [
  { day: 'Monday', time: '4:00 PM – 5:00 PM', subject: 'Mathematics', faculty: 'Demo Faculty 01', room: 'Demo Room 01' },
  { day: 'Tuesday', time: '4:00 PM – 5:00 PM', subject: 'Science', faculty: 'Demo Faculty 02', room: 'Demo Room 01' },
  { day: 'Wednesday', time: '4:00 PM – 5:00 PM', subject: 'English', faculty: 'Demo Faculty 03', room: 'Demo Room 01' },
  { day: 'Thursday', time: '4:00 PM – 5:00 PM', subject: 'Social Science', faculty: 'Demo Faculty 01', room: 'Demo Room 01' },
  { day: 'Friday', time: '4:00 PM – 5:00 PM', subject: 'Mathematics', faculty: 'Demo Faculty 01', room: 'Demo Room 01' },
  { day: 'Saturday', time: '10:00 AM – 11:00 AM', subject: 'Science', faculty: 'Demo Faculty 02', room: 'Demo Room 01' }
];

export const DEMO_FEE_RECORDS: FeeRecord[] = [
  { term: 'Demo Term 01', dueDate: '2026-10-15', amount: 'Demo amount', status: 'Paid', receiptNo: 'DEMO-RECEIPT-01', paidDate: '2026-10-01' },
  { term: 'Demo Term 02', dueDate: '2027-01-15', amount: 'Demo amount', status: 'Upcoming' },
  { term: 'Demo Term 03', dueDate: '2027-04-15', amount: 'Demo amount', status: 'Pending' }
];

export const TEACHER_STUDENTS_LIST: {
  id: string;
  name: string;
  roll: string;
  attendance: number;
  avgMarks: number;
  status: 'Active' | 'Pending';
}[] = Array.from({ length: 10 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0');
  return {
    id: `DEMO-STUDENT-${number}`,
    name: `Demo Student ${number}`,
    roll: `DEMO-ROLL-${number}`,
    attendance: 90 + (index % 10),
    avgMarks: 70 + (index % 20),
    status: index === 9 ? 'Pending' : 'Active'
  };
});

export const TESTIMONIALS_DATA = [
  {
    quote: 'Fictional demo testimonial for previewing the GCC website.',
    author: 'Demo Parent 01',
    role: 'Demo guardian',
    location: 'Example City'
  },
  {
    quote: 'Synthetic sample feedback; this is not a real customer review.',
    author: 'Demo Student 03',
    role: 'Demo student',
    location: 'Example City'
  }
];

export const ACHIEVEMENTS_DATA = [
  { metric: 'Demo', label: 'Sample Progress', context: 'Illustrative placeholder for the website preview.' },
  { metric: 'Demo', label: 'Sample Classes', context: 'Illustrative placeholder for the website preview.' },
  { metric: 'Demo', label: 'Sample Mentoring', context: 'Illustrative placeholder for the website preview.' }
];
