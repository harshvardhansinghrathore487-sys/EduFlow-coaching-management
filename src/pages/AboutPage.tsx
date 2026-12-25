import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Target,
  Eye,
  HeartHandshake,
  CheckCircle2,
  GraduationCap,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import { FACULTY_DATA } from '../data/syntheticData';
import { STUDENTS_STUDY_IMG } from '../assets/images';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. Header Banner */}
      <section className="bg-slate-900 text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
            About Our Institute
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-serif max-w-3xl leading-tight">
            Nurturing Young Minds with Purpose, Precision, and Care
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Founded with a vision to make middle and high school education truly foundational, EduFlow Academy blends academic rigor with empathetic mentorship.
          </p>
        </div>
      </section>

      {/* 2. Philosophy & Heritage */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Our Educational Philosophy
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 leading-snug">
              The Meaning of "EduFlow": Mentorship as a Sacred Commitment
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              In modern education, coaching often turns into an impersonal conveyor belt of test papers. At EduFlow, our name represents our core belief: true learning blossoms when a committed teacher provides undivided guidance, patience, and encouragement.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              For students in Classes 6 through 10, the cognitive shift from concrete arithmetic to abstract algebra, and from elementary science to Newtonian physics and chemical balancing, can be daunting. We deconstruct fear into curiosity, teaching students to embrace challenges as intellectual puzzles rather than academic burdens.
            </p>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>No High-Pressure Tactics</span>
                </p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  We believe in healthy discipline, encouragement, and constructive feedback rather than demoralizing comparisons.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-amber-600" />
                  <span>Foundation for Future Careers</span>
                </p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Solid concepts in Class 9 and 10 provide the indispensable platform for future entrance exams in engineering, medicine, and commerce.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white">
              <img
                src={STUDENTS_STUDY_IMG}
                alt="EduFlow students in library study discussion"
                className="w-full aspect-[4/3] object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="p-5 bg-slate-50 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-800">
                  Focus on Active Collaborative Learning
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Students working together on complex mathematics proofs in our study lounge.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Mission */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold font-serif text-slate-900">Our Mission</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                To empower every student in Classes 6 to 10 with crystal-clear conceptual comprehension in Mathematics, Science, Social Studies, and English; to cultivate disciplined study habits; and to prepare them thoroughly for school and board examinations without anxiety.
              </p>
              <ul className="space-y-2 text-xs text-slate-600 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Maintain a strict 1:25 teacher-student ratio</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Provide daily one-on-one doubt resolution clinics</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Promote active parent-teacher collaboration each term</span>
                </li>
              </ul>
            </div>

            {/* Vision */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold font-serif text-slate-900">Our Vision</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                To be recognized as the premier regional center of excellence for secondary foundational learning, where curious students transform into confident, articulate, and academically resilient young leaders ready for higher secondary success.
              </p>
              <ul className="space-y-2 text-xs text-slate-600 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Eradicate rote memorization in secondary mathematics and sciences</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Build critical thinking and analytical presentation skills</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Foster intellectual curiosity that endures beyond examinations</span>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Faculty Team Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Dedicated Educators
          </div>
          <h2 className="text-3xl font-bold font-serif text-slate-900 mt-1">
            Meet Our Senior Mentors
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Every faculty member at EduFlow holds advanced postgraduate degrees in their subject and brings proven classroom expertise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FACULTY_DATA.map((fac) => (
            <div
              key={fac.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-4 hover:border-slate-300 transition-colors shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-lg font-serif">
                    {fac.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{fac.name}</h3>
                    <p className="text-xs text-amber-700 font-medium">{fac.role}</p>
                  </div>
                </div>

                <div className="text-xs font-semibold text-slate-800">
                  {fac.subject}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {fac.bio}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>{fac.qualification}</span>
                <span className="font-semibold text-slate-700">{fac.experience}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Institutional Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-12 space-y-8">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Core Tenets
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif mt-1">
              The Values That Guide Every Lecture
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs text-slate-300">
            <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
              <p className="font-bold text-white text-sm">Conceptual Transparency</p>
              <p className="mt-1 leading-relaxed">
                We never tell a student "just learn this formula." We derive it, illustrate it, and ensure comprehension.
              </p>
            </div>
            <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
              <p className="font-bold text-white text-sm">Parent Partnership</p>
              <p className="mt-1 leading-relaxed">
                Parents receive transparent attendance and assessment logs with regular one-on-one progress discussions.
              </p>
            </div>
            <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
              <p className="font-bold text-white text-sm">Equal Opportunity</p>
              <p className="mt-1 leading-relaxed">
                No student is categorized or neglected based on an initial low score. We nurture every child’s learning arc.
              </p>
            </div>
            <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700">
              <p className="font-bold text-white text-sm">Academic Honesty</p>
              <p className="mt-1 leading-relaxed">
                Transparent evaluations, genuine feedback, and honest counseling on stream choices after Class 10.
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between border-t border-slate-800 gap-4">
            <p className="text-xs text-slate-400">
              Want to see our classroom methodology in action?
            </p>
            <Link
              to="/enquiry"
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <span>Book a Campus Counseling Session</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
