import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Layers, CalendarCheck, ChartNoAxesCombined, HeartHandshake, BookOpen, Clock } from 'lucide-react';
import { COURSES_DATA } from '../data/syntheticData';
import { EnquiryPage } from './EnquiryPage';

const pillars = [
  { title: 'Live Batches', icon: Layers, text: 'Explore structured class groups and keep learning organized.' },
  { title: 'Smart Attendance', icon: CalendarCheck, text: 'Track attendance records across classes and dates.' },
  { title: 'Performance Analytics', icon: ChartNoAxesCombined, text: 'Review assessments and follow academic progress.' },
  { title: 'Mentorship', icon: HeartHandshake, text: 'Connect classroom learning with dedicated faculty guidance.' }
];

export const HomePage: React.FC = () => {
  const location = useLocation();
  useEffect(() => {
    const section = (location.state as { section?: string } | null)?.section;
    if (section && ['features', 'courses', 'admission-enquiry'].includes(section)) {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location]);
  const [grade, setGrade] = useState(10);
  const course = COURSES_DATA.find(c => c.grade === grade) ?? COURSES_DATA[4];
  return <div className="public-page">
    <section className="brand-mesh relative overflow-hidden text-white">
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-semibold tracking-wide">EDUFLOW · ADMISSIONS OPEN</span>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08]">Learning, connected.<br /><span className="text-cyan-200">Progress, visible.</span></h1>
          <p className="text-base sm:text-lg text-indigo-100 max-w-xl leading-relaxed">Explore EduFlow Academy for Classes 6–10. Bring structured learning, faculty mentorship and academic progress together.</p>
          <div className="flex flex-wrap gap-3">
            <a href="#admission-enquiry" onClick={e => { e.preventDefault(); document.getElementById('admission-enquiry')?.scrollIntoView({ behavior: 'smooth' }); }} className="inline-flex items-center gap-2 rounded-xl bg-white text-indigo-900 px-5 py-3 font-semibold shadow-lg">Request Admission / Book Demo <ArrowRight size={18} /></a>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/15 backdrop-blur-md px-5 py-3 font-semibold hover:bg-white/25"><Play size={17} /> Explore Live Demo</Link>
          </div>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-5 rounded-3xl border border-white/25 bg-white/15 backdrop-blur-xl p-6 shadow-2xl space-y-4">
          <p className="text-xs tracking-widest uppercase font-bold text-cyan-100">Learning workspace</p>
          <h2 className="text-2xl font-bold">EduFlow Academy</h2>
          {['Classes 6–10', 'Concept focused curriculum', 'Faculty led study support'].map((item, i) => <div key={item} className="flex items-center gap-3 rounded-xl bg-white/10 border border-white/15 p-3 text-sm"><span className="grid place-items-center rounded-lg bg-white/20 w-8 h-8">{i + 1}</span>{item}</div>)}
        </motion.div>
      </div>
    </section>
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 space-y-20">
      <section id="features" className="scroll-mt-24 space-y-6">
        <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Platform features</p><h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">A clearer view of learning</h2></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map(({ title, icon: Icon, text }, i) => <motion.article key={title} whileHover={{ y: -5 }} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-indigo-100 bg-white/85 p-6 shadow-sm hover:shadow-lg hover:shadow-indigo-100 space-y-4">
            <span className="grid place-items-center w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700"><Icon size={22} /></span>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="text-sm text-slate-600 leading-relaxed">{text}</p>
          </motion.article>)}
        </div>
      </section>
      <section id="courses" className="scroll-mt-24 space-y-5">
        <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Course showcase</p><h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2">Explore Classes 6–10</h2></div>
        <div className="flex flex-wrap gap-2">{[6,7,8,9,10].map(n => <button key={n} aria-pressed={grade === n} onClick={() => setGrade(n)} className={`px-4 py-2 rounded-xl text-sm font-semibold ${grade === n ? 'bg-indigo-600 text-white' : 'bg-white border border-indigo-100 text-slate-700'}`}>Class {n}</button>)}</div>
        <div className="rounded-3xl border border-indigo-100 bg-white/85 p-6 sm:p-8 space-y-5 shadow-sm">
          <div><h3 className="text-2xl font-bold">{course.title}</h3><p className="text-sm text-slate-600 mt-2">{course.subtitle}</p></div>
          <div className="grid sm:grid-cols-2 gap-3">{course.subjects.map(sub => <div key={sub.name} className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-4"><h4 className="font-semibold flex items-center gap-2"><BookOpen size={17} className="text-indigo-600" />{sub.name}</h4><p className="text-sm text-slate-600 mt-1">{sub.description}</p></div>)}</div>
          <div className="flex flex-wrap gap-3">{course.batchTimings.map(time => <span key={time} className="inline-flex items-center gap-2 text-xs text-slate-600"><Clock size={15} />{time}</span>)}</div>
          <Link to="/enquiry" state={{ preselectedClass: `Class ${grade}` }} className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700">Enquire for Class {grade} <ArrowRight size={16} /></Link>
        </div>
      </section>
      <section id="admission-enquiry" className="scroll-mt-24 grid lg:grid-cols-5 gap-8 items-start">
        <div className="space-y-4 lg:col-span-2"><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Admissions</p><h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Request admission or book a demo</h2><p className="text-slate-600 leading-relaxed">Share your details with the academic counseling team to discuss classes and batch availability.</p></div>
        <div className="lg:col-span-3"><EnquiryPage embedded /></div>
      </section>
    </div>
  </div>;
};
