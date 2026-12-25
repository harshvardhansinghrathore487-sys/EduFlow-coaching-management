import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Users,
  Award,
  Calendar,
  Compass,
  FileText,
  Clock,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { COURSES_DATA, FACULTY_DATA, ACHIEVEMENTS_DATA, TESTIMONIALS_DATA } from '../data/syntheticData';
import { HERO_CLASSROOM_IMG, STUDENTS_STUDY_IMG, INSTITUTE_CAMPUS_IMG } from '../assets/images';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedClassTab, setSelectedClassTab] = useState<number>(10);
  const [heroImgLoaded, setHeroImgLoaded] = useState(true);
  const [studyImgLoaded, setStudyImgLoaded] = useState(true);
  const [campusImgLoaded, setCampusImgLoaded] = useState(true);

  const activeCourse = COURSES_DATA.find((c) => c.grade === selectedClassTab) || COURSES_DATA[4];

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. Hero Section */}
      <section className="relative pt-8 pb-16 lg:pt-16 lg:pb-24 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white overflow-hidden">
        {/* Subtle geometric texture */}
        <div className="absolute inset-0 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Headline & Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Trust Badge - clean unboxed typography */}
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 tracking-wide">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>ADMISSIONS OPEN FOR ACADEMIC SESSION 2026–27</span>
                <span aria-hidden="true">·</span>
                <span>CLASSES 6 TO 10</span>
              </div>

              {/* Main Headline with balanced wrap */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-serif tracking-tight leading-[1.12] text-white">
                Building Strong Foundations for a <span className="text-amber-400 italic">Brighter Future</span>
              </h1>

              {/* Supporting Proposition */}
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                EduFlow Academy provides rigorous, concept-first academic mentorship for middle and secondary school students. We nurture curiosity, instill disciplined study habits, and prepare young scholars for board excellence and competitive readiness.
              </p>

              {/* Core Features Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Max 25 Per Batch</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Weekly Mock Tests</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Dedicated Doubt Pods</span>
                </div>
              </div>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link
                  to="/courses"
                  className="px-6 py-3.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl shadow-md transition-all flex items-center gap-2 group"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/enquiry"
                  className="px-6 py-3.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all flex items-center gap-2"
                >
                  <span>Book Free Counseling</span>
                </Link>
              </div>

              {/* Trust Metrics Adjacency */}
              <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-6 text-left">
                <div>
                  <p className="text-2xl sm:text-3xl font-bold font-serif text-white tabular-nums">100%</p>
                  <p className="text-xs text-slate-400 mt-0.5">Board Pass Rate</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold font-serif text-amber-400 tabular-nums">14+ Yrs</p>
                  <p className="text-xs text-slate-400 mt-0.5">Teaching Heritage</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold font-serif text-white tabular-nums">4 Core</p>
                  <p className="text-xs text-slate-400 mt-0.5">Subjects Covered</p>
                </div>
              </div>

            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-slate-700/60 shadow-2xl bg-slate-800">
                {heroImgLoaded ? (
                  <img
                    src={HERO_CLASSROOM_IMG}
                    alt="EduFlow modern coaching classroom with teacher and attentive students"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgLoaded(false)}
                    className="w-full aspect-[4/3] object-cover hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-tr from-slate-900 to-slate-800 p-8 flex flex-col justify-end text-white">
                    <span className="text-amber-400 font-serif text-lg font-bold">EduFlow Learning Environment</span>
                    <p className="text-sm text-slate-300 mt-1">Modern interactive classrooms equipped for focused academic discovery.</p>
                  </div>
                )}
                
                {/* Floating Highlight Banner */}
                <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md p-3.5 rounded-xl border border-slate-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">Interactive Board Classes</p>
                      <p className="text-[11px] text-slate-400">Class 6 through 10 Comprehensive Curriculum</p>
                    </div>
                  </div>
                  <Link
                    to="/enquiry"
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                  >
                    <span>Enquire</span>
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Institute Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white">
              {studyImgLoaded ? (
                <img
                  src={STUDENTS_STUDY_IMG}
                  alt="Students studying collaboratively at EduFlow institute"
                  referrerPolicy="no-referrer"
                  onError={() => setStudyImgLoaded(false)}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-amber-50 p-6 flex flex-col justify-center items-center text-center">
                  <BookOpen className="w-12 h-12 text-amber-600 mb-2" />
                  <p className="text-sm font-semibold text-slate-800">Collaborative Study Library</p>
                </div>
              )}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>Subject Study Library & Doubt Pods</span>
                <span className="font-semibold text-slate-900">Open 7:00 AM – 8:00 PM</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Welcome to EduFlow
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 leading-tight">
              A Tradition of Academic Care, Powered by Modern Teaching Methods
            </h2>
            <p className="text-slate-600 leading-relaxed">
              At EduFlow Academy, we believe that academic brilliance is not an accident of talent; it is the natural consequence of structured fundamentals, consistent inquiry, and caring mentorship. Middle school (Classes 6 to 8) is where learning habits and math confidence take root, while secondary school (Classes 9 & 10) demands analytical depth and rigorous exam strategy.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Our small batch sizes ensure that no student sits invisibly at the back. Every teacher knows each pupil’s strengths and friction points, guiding them through personalized worksheets and compassionate feedback.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center gap-2.5 font-semibold text-slate-900 text-sm">
                  <Compass className="w-4 h-4 text-amber-600" />
                  <span>Concept-First Pedagogy</span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 leading-normal">
                  We eradicate rote memorization by visually proving mathematical theorems and demonstrating scientific principles.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center gap-2.5 font-semibold text-slate-900 text-sm">
                  <Users className="w-4 h-4 text-amber-600" />
                  <span>Personalized Doubt Pods</span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 leading-normal">
                  Dedicated evening clinic hours where students clarify tricky homework questions one-on-one with faculty mentors.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-amber-700 transition-colors"
              >
                <span>Read our institutional philosophy & mission</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Classes 6 to 10 Interactive Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Tailored For Every Stage
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif text-slate-900">
            Comprehensive Courses for Classes 6 to 10
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Select a class below to explore the syllabus curriculum, batch timings, and focus areas designed for school success and board preparation.
          </p>
        </div>

        {/* Segmented Class Selector Tabs */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex p-1.5 bg-slate-100 rounded-xl border border-slate-200 overflow-x-auto max-w-full">
            {[6, 7, 8, 9, 10].map((grade) => (
              <button
                key={grade}
                onClick={() => setSelectedClassTab(grade)}
                className={`px-5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  selectedClassTab === grade
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                Class {grade}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Course Spotlight Card */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Course Specs */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-amber-700 font-semibold mb-1">
                  <span>Class {activeCourse.grade} Curriculum</span>
                  <span>·</span>
                  <span>Batch Capacity: {activeCourse.batchSize}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900">
                  {activeCourse.title}
                </h3>
                <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                  {activeCourse.subtitle}
                </p>
              </div>

              {/* 4 Subjects Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeCourse.subjects.map((sub) => (
                  <div key={sub.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-900">{sub.name}</h4>
                      <span className="text-[11px] text-slate-500 font-medium">{sub.weeklyHours}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-snug">{sub.description}</p>
                    <div className="mt-2 text-[11px] text-amber-700 font-medium">
                      Key Topics: {sub.keyTopics.slice(0, 3).join(', ')}
                    </div>
                  </div>
                ))}
              </div>

              {/* Highlights */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Key Program Inclusions
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  {activeCourse.keyHighlights.map((hl, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Timings & Action Card */}
            <div className="lg:col-span-5 bg-slate-50 rounded-xl p-6 border border-slate-200 space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Batch Schedules</h4>
                <div className="mt-3 space-y-2 text-xs text-slate-600">
                  {activeCourse.batchTimings.map((time, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="font-medium text-slate-800">{time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-200/60">
                <p className="text-xs font-semibold text-amber-900">Academic Transparency Note</p>
                <p className="text-[11px] text-amber-800 mt-1 leading-relaxed">
                  Fee structure is customized according to individual subject enrollment and merit scholarship test score. Contact our academic desk for complete brochure.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => navigate('/enquiry', { state: { preselectedClass: `Class ${activeCourse.grade}` } })}
                  className="w-full py-3 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow transition-colors flex items-center justify-center gap-2"
                >
                  <span>Enquire for Class {activeCourse.grade}</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>

                <Link
                  to="/courses"
                  className="w-full py-2.5 text-xs font-semibold text-center block text-slate-700 hover:text-slate-900 border border-slate-200 bg-white rounded-lg transition-colors"
                >
                  View All Class Syllabi
                </Link>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* 4. Teaching Methodology */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
              The EduFlow Pedagogy
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif mt-2">
              Our Four-Pillar Teaching Methodology
            </h2>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              Designed around how young students grasp, apply, and retain complex ideas without unnecessary stress.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
              <span className="text-xs font-mono font-bold text-amber-400">01. Clarity</span>
              <h3 className="text-lg font-bold font-serif text-white">Concept Clarity First</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Before introducing shortcuts or rote formulas, we ensure students grasp the foundational logic through visual representations and guided inquiry.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
              <span className="text-xs font-mono font-bold text-amber-400">02. Evaluation</span>
              <h3 className="text-lg font-bold font-serif text-white">Periodic Assessment</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bi-weekly assessments mirror school and board exam patterns, training students in time management, speed, and clean step-by-step presentation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
              <span className="text-xs font-mono font-bold text-amber-400">03. Support</span>
              <h3 className="text-lg font-bold font-serif text-white">Dedicated Doubt Pods</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Every evening from 5:30 to 7:00 PM, subject teachers are available for one-on-one doubt resolution so questions never accumulate unsolved.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
              <span className="text-xs font-mono font-bold text-amber-400">04. Strategy</span>
              <h3 className="text-lg font-bold font-serif text-white">3-Cycle Revision</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                For Classes 9 & 10, the curriculum completes well before school pre-boards, allowing 3 complete revision cycles and past 10-year question solving.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. Faculty & Mentors Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Experienced Educators
            </div>
            <h2 className="text-3xl font-bold font-serif text-slate-900 mt-1">
              Mentors Dedicated to Student Growth
            </h2>
          </div>
          <Link
            to="/about"
            className="text-xs font-semibold text-slate-700 hover:text-slate-900 flex items-center gap-1.5"
          >
            <span>Learn more about faculty qualifications</span>
            <ChevronRight className="w-4 h-4 text-amber-600" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FACULTY_DATA.slice(0, 3).map((fac) => (
            <div
              key={fac.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-lg font-serif">
                  {fac.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{fac.name}</h3>
                  <p className="text-xs text-amber-700 font-medium">{fac.role}</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{fac.bio}</p>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>{fac.qualification}</span>
                <span className="font-semibold text-slate-700">{fac.experience}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Institutional Achievements */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Proven Track Record
            </div>
            <h2 className="text-3xl font-bold font-serif text-slate-900 mt-1">
              Measurable Academic Excellence
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Our students consistently outperform school and state benchmarks through regular study discipline.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {ACHIEVEMENTS_DATA.map((ach, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-2">
                <p className="text-3xl sm:text-4xl font-bold font-serif text-slate-900 tabular-nums">
                  {ach.metric}
                </p>
                <p className="text-xs font-semibold text-slate-900">{ach.label}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">{ach.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Attributable Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Voices of Parents & Students
          </div>
          <h2 className="text-3xl font-bold font-serif text-slate-900 mt-1">
            Trusted by Families Year After Year
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS_DATA.map((t, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-4 shadow-sm"
            >
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
                "{t.quote}"
              </p>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-900">{t.author}</p>
                <p className="text-[11px] text-slate-500">{t.role} · {t.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Campus & Contact Visit Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Visit Our Institute
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold font-serif">
                Experience the EduFlow Difference
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed max-w-xl">
                We invite parents and prospective students to visit our campus, observe a live classroom demo session, and consult with our academic counselor.
              </p>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>EduFlow Academic Complex, 2nd Floor, Vidya Vihar, Sector 4</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Direct Counseling Line: +91 98765 43210</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>support@eduflow.demo</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/enquiry"
                  className="px-6 py-3 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors"
                >
                  Submit Admission Enquiry
                </Link>
                <Link
                  to="/courses"
                  className="px-6 py-3 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors"
                >
                  View All Batches
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800">
                {campusImgLoaded ? (
                  <img
                    src={INSTITUTE_CAMPUS_IMG}
                    alt="EduFlow campus building exterior"
                    referrerPolicy="no-referrer"
                    onError={() => setCampusImgLoaded(false)}
                    className="w-full aspect-[4/3] object-cover"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-slate-800 p-6 flex flex-col justify-center text-center">
                    <p className="text-sm font-semibold text-slate-200">EduFlow Main Campus</p>
                  </div>
                )}
                <div className="p-4 bg-slate-800/90 text-xs text-slate-300 flex items-center justify-between">
                  <span>Counseling Desks Open Daily</span>
                  <span className="text-amber-400 font-semibold">9:00 AM – 7:00 PM</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
