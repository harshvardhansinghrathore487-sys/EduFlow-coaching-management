import React, { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) { setDisplay(value); return; }
    const animation = animate(0, value, { duration: 0.7, onUpdate: n => setDisplay(Math.round(n)) });
    return () => animation.stop();
  }, [value, reduced]);
  return <>{display.toLocaleString()}</>;
}

export function KpiCard({ label, value, index }: { label: string; value: number | string; index: number }) {
  const reduced = useReducedMotion();
  return <motion.article initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : index * 0.06 }} whileHover={reduced ? undefined : { y: -4 }} className={`rounded-2xl border border-indigo-100/80 bg-white/90 p-5 shadow-sm transition-shadow hover:shadow-lg hover:shadow-indigo-100/70 ${index === 0 ? 'sm:col-span-2 bg-gradient-to-br from-indigo-50 to-white' : ''}`}>
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">{typeof value === 'number' ? <CountUp value={value} /> : value}</p>
  </motion.article>;
}

export function AssessmentTrend({ dates, loading = false, error = false }: { dates: (string | null)[]; loading?: boolean; error?: boolean }) {
  const counts = new Map<string, number>();
  dates.forEach(date => { if (date) counts.set(date.slice(0, 10), (counts.get(date.slice(0, 10)) ?? 0) + 1); });
  const data = [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-12).map(([date, count]) => ({ date, count }));
  return <section className="rounded-2xl border border-indigo-100 bg-white/90 p-5 shadow-sm space-y-3">
    <div><h3 className="font-bold text-slate-900">Assessment activity</h3><p className="text-xs text-slate-500">Scheduled assessments by test date</p></div>
    {loading ? <div role="status" className="ui-shimmer h-48 rounded-xl" /> : error ? <p role="alert" className="text-sm text-rose-700">Assessment activity could not be loaded.</p> : data.length === 0 ? <p className="py-12 text-center text-sm text-slate-500">No assessment activity yet.</p> :
      <div className="h-52 w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ left: -24, right: 12, top: 8, bottom: 0 }}>
        <defs><linearGradient id="assessment-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0.03} /></linearGradient></defs>
        <CartesianGrid strokeDasharray="3 4" stroke="#e2e8f0" vertical={false} /><XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} /><YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
        <Tooltip /><Area type="monotone" dataKey="count" name="Assessments" stroke="#6366f1" strokeWidth={2} fill="url(#assessment-fill)" />
      </AreaChart></ResponsiveContainer></div>}
  </section>;
}
