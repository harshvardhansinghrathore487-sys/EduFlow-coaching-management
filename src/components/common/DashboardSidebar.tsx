import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogOut, GraduationCap } from 'lucide-react';

type Item<T extends string> = { id: T; label: string; icon: React.ReactNode };

export function DashboardSidebar<T extends string>({ items, active, onSelect, title, name, onLogout }: {
  items: Item<T>[]; active: T; onSelect: (id: T) => void; title: string; name: string; onLogout: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const reduceMotion = useReducedMotion();
  return (
    <motion.aside initial={false} animate={{ width: collapsed ? 76 : 256 }} transition={{ duration: reduceMotion ? 0 : 0.22 }} className="hidden lg:flex shrink-0 flex-col bg-white/85 backdrop-blur-xl border-r border-slate-200/80 overflow-hidden">
      <div className="flex items-center gap-3 p-4 border-b border-slate-100 min-h-20">
        <span className="shrink-0 w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center shadow-lg shadow-indigo-200"><GraduationCap size={22} /></span>
        {!collapsed && <div className="min-w-0"><p className="text-[10px] uppercase tracking-[.2em] text-indigo-600 font-bold">EduFlow</p><p className="text-sm font-bold text-slate-900 truncate">{title}</p></div>}
      </div>
      <div className="p-3 flex-1">
        {!collapsed && <p className="px-3 py-3 text-[10px] uppercase tracking-[.18em] font-bold text-slate-400">Workspace</p>}
        <nav className="space-y-1" aria-label={`${title} navigation`}>
          {items.map(item => <button key={item.id} type="button" title={collapsed ? item.label : undefined} aria-current={active === item.id ? 'page' : undefined} onClick={() => onSelect(item.id)} className={`relative w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${collapsed ? 'justify-center' : ''} ${active === item.id ? 'text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
            {active === item.id && <motion.span layoutId="workspace-active-tab" transition={{ duration: reduceMotion ? 0 : 0.25 }} className="absolute inset-0 rounded-xl bg-indigo-100/80 border border-indigo-200" />}
            <span className="relative shrink-0">{item.icon}</span>{!collapsed && <span className="relative truncate">{item.label}</span>}
          </button>)}
        </nav>
      </div>
      <div className="p-3 border-t border-slate-100 space-y-2">
        {!collapsed && <p className="px-3 text-xs font-semibold text-slate-500 truncate">{name}</p>}
        <button type="button" onClick={onLogout} title="Sign out" className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-600 hover:bg-rose-50 hover:text-rose-700"><LogOut size={18} className="shrink-0" />{!collapsed && 'Sign out'}</button>
        <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100">{collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}{!collapsed && 'Collapse sidebar'}</button>
      </div>
    </motion.aside>
  );
}

export function LiveSyncBadge({ live }: { live: boolean }) {
  return <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"><span className="relative flex h-2 w-2">{live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />}<span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span>{live ? 'Live Sync' : 'Demo workspace'}</span>;
}
