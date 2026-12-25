import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export const NotificationToast: React.FC = () => {
  const { toast, clearToast } = useApp();

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
    info: <Info className="w-5 h-5 text-sky-600 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
  };

  const bgStyles = {
    success: 'border-emerald-200 bg-white shadow-lg text-slate-800',
    info: 'border-sky-200 bg-white shadow-lg text-slate-800',
    warning: 'border-amber-200 bg-white shadow-lg text-slate-800'
  };

  return (
    <AnimatePresence>{toast && <motion.aside key={toast.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} aria-label="Notification" role="status" className="fixed bottom-6 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)]">
      <div className={`p-4 rounded-xl border flex items-start gap-3 ${bgStyles[toast.type]}`}>
        {icons[toast.type]}
        <div className="flex-1 pr-2">
          <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.message}</p>
        </div>
        <button
          onClick={clearToast}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.aside>}</AnimatePresence>
  );
};
