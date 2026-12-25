import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  HelpCircle,
  FileCheck,
  CalendarCheck
} from 'lucide-react';
import { COURSES_DATA } from '../data/syntheticData';

export const CoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const [filterGrade, setFilterGrade] = useState<number | 'all'>('all');

  const filteredCourses =
    filterGrade === 'all'
      ? COURSES_DATA
      : COURSES_DATA.filter((c) => c.grade === filterGrade);

  const handleEnquire = (gradeNum: number) => {
    navigate('/enquiry', { state: { preselectedClass: `Class ${gradeNum}` } });
  };

  return (
    <div className="space-y-16 pb-20">
      
      {/* Header Banner */}
      <section className="bg-slate-900 text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Academic Curriculum & Programs
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-serif max-w-3xl leading-tight">
            Comprehensive Courses for Classes 6 to 10
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Every grade has unique developmental and cognitive requirements. Our curriculum is mapped systematically across Mathematics, Science, English, and Social Science to guarantee both school mastery and competitive foundation.
          </p>

          {/* Interactive Class Filter Buttons */}
          <div className="pt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-2 font-medium">Filter by Class:</span>
            <button
              onClick={() => setFilterGrade('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filterGrade === 'all'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All Grades (6–10)
            </button>
            {[6, 7, 8, 9, 10].map((g) => (
              <button
                key={g}
                onClick={() => setFilterGrade(g)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  filterGrade === g
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Class {g}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Courses List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Transparent Fee & Policy Notice */}
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-900">
                Transparent Fee Structure Policy
              </p>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                Fees vary depending on 4-subject bundle or individual subject selection, and up to 40% merit scholarships are available through our diagnostic admission test.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/enquiry')}
            className="px-4 py-2 text-xs font-semibold text-slate-900 bg-white border border-amber-300 hover:bg-amber-100 rounded-lg shrink-0 transition-colors"
          >
            Request Fee & Scholarship Details
          </button>
        </div>

        {/* Course Cards Container */}
        <div className="space-y-12">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              id={`class-${course.grade}`}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:border-slate-300 transition-all"
            >
              {/* Card Header Strip */}
              <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
                      <span>Class {course.grade} Academic Year</span>
                      <span>·</span>
                      <span>Batch Cap: {course.batchSize}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold font-serif">{course.title}</h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                      {course.tagline}
                    </p>
                  </div>

                  <button
                    onClick={() => handleEnquire(course.grade)}
                    className="self-start md:self-center px-5 py-2.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-all shadow flex items-center gap-2"
                  >
                    <span>Enquire for Class {course.grade}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 sm:p-8 space-y-8">
                
                {/* 4 Core Subjects Grid */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4">
                    Core Subjects Breakdown
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {course.subjects.map((sub) => (
                      <div
                        key={sub.name}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white transition-colors space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">{sub.name}</h4>
                          <span className="text-xs font-semibold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                            {sub.weeklyHours}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {sub.description}
                        </p>
                        <div className="pt-1 text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">Core Units: </span>
                          {sub.keyTopics.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Highlights & Batches Split */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-slate-100">
                  
                  {/* Highlights */}
                  <div className="md:col-span-7 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Methodology & Academic Features
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                      {course.keyHighlights.map((hl, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Batch Schedules */}
                  <div className="md:col-span-5 bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Available Batch Timings</span>
                    </h3>
                    <div className="space-y-1.5 text-xs text-slate-700">
                      {course.batchTimings.map((time, idx) => (
                        <div key={idx} className="p-2 bg-white rounded border border-slate-200 font-medium">
                          {time}
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 italic">
                      * Weekend doubt clinic runs every Saturday 4:00 PM – 7:00 PM.
                    </p>
                  </div>

                </div>

              </div>

            </div>
          ))}
        </div>

      </div>

    </div>
  );
};
