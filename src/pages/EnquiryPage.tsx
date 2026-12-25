import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/Supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Phone,
  Mail,
  User,
  BookOpen,
  Clock,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles
} from 'lucide-react';

interface FormState {
  studentName: string;
  parentName: string;
  targetClass: string;
  phone: string;
  email: string;
  preferredBatch: string;
  message: string;
}

interface FormErrors {
  studentName?: string;
  parentName?: string;
  targetClass?: string;
  phone?: string;
  email?: string;
}

export const EnquiryPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const preselected = (location.state as { preselectedClass?: string })?.preselectedClass || 'Class 10';

  const [formData, setFormData] = useState<FormState>({
    studentName: '',
    parentName: '',
    targetClass: preselected,
    phone: '',
    email: '',
    preferredBatch: 'Evening Batch (4:30 PM)',
    message: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);
  const [submissionComplete, setSubmissionComplete] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  useEffect(() => {
    if ((location.state as { preselectedClass?: string })?.preselectedClass) {
      setFormData((prev) => ({
        ...prev,
        targetClass: (location.state as { preselectedClass?: string }).preselectedClass!
      }));
    }
  }, [location.state]);

  const validate = (): boolean => {
    const errs: FormErrors = {};

    if (!formData.studentName.trim() || formData.studentName.trim().length < 3) {
      errs.studentName = 'Please enter student full name (at least 3 characters)';
    }

    if (!formData.parentName.trim() || formData.parentName.trim().length < 3) {
      errs.parentName = 'Please enter parent/guardian name';
    }

    if (!formData.targetClass) {
      errs.targetClass = 'Please select a target class';
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      errs.phone = 'Please provide a valid 10-digit mobile number';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      const { error } = await supabase.from('enquiries').insert({
        student_name: formData.studentName.trim(),
        parent_name: formData.parentName.trim(),
        target_class: formData.targetClass.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || null,
        preferred_batch: formData.preferredBatch?.trim() || null,
        message: formData.message.trim() || null,
        status: 'new'
      });
      if (error) {
        setSubmissionError('Your enquiry could not be submitted right now. Please try again.');
        return;
      }

      setSubmittedRefId(null);
      setSubmissionComplete(true);
    } catch {
      setSubmissionError('Your enquiry could not be submitted right now. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionComplete(false);
    setSubmittedRefId(null);
    setSubmissionError(null);
    setFormData({
      studentName: '',
      parentName: '',
      targetClass: 'Class 10',
      phone: '',
      email: '',
      preferredBatch: 'Evening Batch (4:30 PM)',
      message: ''
    });
    setErrors({});
  };

  return (
    <div className={embedded ? '' : 'space-y-16 pb-20'}>
      
      {/* Header Banner */}
      {!embedded && <section className="brand-mesh text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Admissions & Academic Counseling
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif max-w-2xl leading-tight">
            Admission Enquiry for Session 2026–27
          </h1>
          <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
            Fill out the form below to request a personalized academic consultation, schedule a free diagnostic assessment, or enquire about batch availability.
          </p>
        </div>
      </section>}

      {/* Main Container */}
      <div className={embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
        <div className={embedded ? '' : 'grid grid-cols-1 lg:grid-cols-12 gap-12 items-start'}>
          
          {/* Left Info & Counseling Details */}
          {!embedded && <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-base font-bold font-serif text-slate-900">
                What Happens After You Enquire?
              </h3>
              <ul className="space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-bold shrink-0 text-[11px]">
                    1
                  </span>
                  <span>
                    <strong className="text-slate-800">Prompt Callback:</strong> An academic coordinator will call within 24 working hours to discuss your child’s current syllabus and learning goals.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-bold shrink-0 text-[11px]">
                    2
                  </span>
                  <span>
                    <strong className="text-slate-800">Free Diagnostic Test:</strong> Student takes an optional 45-minute conceptual check to assess foundation and qualify for merit scholarships.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-bold shrink-0 text-[11px]">
                    3
                  </span>
                  <span>
                    <strong className="text-slate-800">Classroom Demo & Batch Assignment:</strong> Attend a complimentary trial lecture with our senior faculty before confirming enrollment.
                  </span>
                </li>
              </ul>
            </div>

            {/* Direct Contact Card */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-4 text-xs">
              <p className="font-bold text-sm text-amber-400">Prefer to Speak Directly?</p>
              <p className="text-slate-300 leading-relaxed">
                You are welcome to visit our counseling center or call during office hours (Mon–Sat, 7:00 AM – 8:00 PM).
              </p>
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2 text-slate-200">
                  <Phone className="w-4 h-4 text-amber-400" />
                  <span>+91 98765 43210 / +91 98123 45678</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Mail className="w-4 h-4 text-amber-400" />
                  <span>support@eduflow.demo</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Batch Integrity Guarantee</p>
              <p className="mt-1 leading-normal text-[11px]">
                We maintain an absolute cap of 25 students per batch. Once a batch fills, admissions are closed to maintain our quality benchmark.
              </p>
            </div>
          </div>}

          {/* Right Form / Success Card */}
          <div className={embedded ? '' : 'lg:col-span-7'}>
            <AnimatePresence>{submissionComplete && <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-5 right-5 z-50 rounded-2xl border border-emerald-200 bg-white px-5 py-3 shadow-xl text-sm font-semibold text-emerald-800 flex items-center gap-2"><CheckCircle2 size={18} /> Enquiry submitted successfully</motion.div>}</AnimatePresence>
            {submissionComplete ? (
              /* Success State */
              <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-serif text-slate-900">
                      Admission Enquiry Submitted Successfully
                    </h3>
                    {submittedRefId && <p className="text-xs text-emerald-700 font-medium">
                      Reference Number: <span className="font-mono font-bold text-slate-900">{submittedRefId}</span>
                    </p>}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                  <p className="font-semibold text-slate-800">Summary of Registered Request:</p>
                  <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
                    <div>
                      <span className="text-slate-400">Student: </span>
                      <strong className="text-slate-800">{formData.studentName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Parent: </span>
                      <strong className="text-slate-800">{formData.parentName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Target Grade: </span>
                      <strong className="text-slate-800">{formData.targetClass}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Contact: </span>
                      <strong className="text-slate-800">{formData.phone}</strong>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400">Preferred Timing: </span>
                      <strong className="text-slate-800">{formData.preferredBatch}</strong>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Your enquiry has been received. Our academic counselor will follow up on <strong className="text-slate-800">{formData.phone}</strong>.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={handleReset}
                    className="px-5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Submit Another Enquiry
                  </button>

                  <Link
                    to="/dashboard/admin"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    View in Admin Enquiry CRM
                  </Link>

                  <Link
                    to="/courses"
                    className="px-5 py-2.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
                  >
                    Explore Course Syllabi
                  </Link>
                </div>
              </div>
            ) : (
              /* Active Form */
              <form
                onSubmit={handleSubmit}
                className="bg-white/85 backdrop-blur-xl rounded-3xl border border-indigo-100 p-6 sm:p-8 shadow-xl shadow-indigo-100/60 space-y-6 [&_input]:focus:ring-4 [&_input]:focus:ring-indigo-100 [&_select]:focus:ring-4 [&_select]:focus:ring-indigo-100 [&_textarea]:focus:ring-4 [&_textarea]:focus:ring-indigo-100"
                noValidate
              >
                {submissionError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{submissionError}</p>}
                <div>
                  <h3 className="text-xl font-bold font-serif text-slate-900">
                    Student Details & Subject Inquiry
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Please provide accurate details so our academic counselor can advise the most suitable batch.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Student Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Student Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.studentName}
                        onChange={(e) => {
                          setFormData({ ...formData, studentName: e.target.value });
                          if (errors.studentName) setErrors({ ...errors, studentName: undefined });
                        }}
                        placeholder="e.g. Aarav Sharma"
                        className={`w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                          errors.studentName ? 'border-rose-400' : 'border-slate-300'
                        }`}
                      />
                    </div>
                    {errors.studentName && (
                      <p className="text-[11px] text-rose-500">{errors.studentName}</p>
                    )}
                  </div>

                  {/* Parent Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Parent / Guardian Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.parentName}
                      onChange={(e) => {
                        setFormData({ ...formData, parentName: e.target.value });
                        if (errors.parentName) setErrors({ ...errors, parentName: undefined });
                      }}
                      placeholder="e.g. Ramesh Sharma"
                      className={`w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                        errors.parentName ? 'border-rose-400' : 'border-slate-300'
                      }`}
                    />
                    {errors.parentName && (
                      <p className="text-[11px] text-rose-500">{errors.parentName}</p>
                    )}
                  </div>

                  {/* Target Class */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Target Class (2026–27) <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.targetClass}
                      onChange={(e) => {
                        setFormData({ ...formData, targetClass: e.target.value });
                        if (errors.targetClass) setErrors({ ...errors, targetClass: undefined });
                      }}
                      className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    >
                      <option value="Class 6">Class 6 (Foundation Program)</option>
                      <option value="Class 7">Class 7 (Academic Accelerator)</option>
                      <option value="Class 8">Class 8 (High School Catalyst)</option>
                      <option value="Class 9">Class 9 (Pre-Board Intensive)</option>
                      <option value="Class 10">Class 10 (Board Pinnacle Program)</option>
                    </select>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (errors.phone) setErrors({ ...errors, phone: undefined });
                      }}
                      placeholder="10-digit mobile number"
                      maxLength={14}
                      className={`w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                        errors.phone ? 'border-rose-400' : 'border-slate-300'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-rose-500">{errors.phone}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="parent@example.com"
                      className={`w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                        errors.email ? 'border-rose-400' : 'border-slate-300'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-rose-500">{errors.email}</p>
                    )}
                  </div>

                  {/* Preferred Batch Timing */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Preferred Batch Timing
                    </label>
                    <select
                      value={formData.preferredBatch}
                      onChange={(e) => setFormData({ ...formData, preferredBatch: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    >
                      <option value="Morning Batch (6:30 AM / 7:00 AM)">Morning Batch (6:30 AM – 8:45 AM)</option>
                      <option value="Evening Batch (4:30 PM – 7:30 PM)">Evening Batch (4:30 PM – 7:30 PM)</option>
                      <option value="Weekend Doubts + Regular Evening">Weekend Doubts + Regular Evening</option>
                    </select>
                  </div>

                </div>

                {/* Specific Learning Goals or Questions */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Specific Learning Goals / Subject Focus
                  </label>
                  <textarea
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="e.g. My child needs extra help in Mathematics geometry and physics numericals; interested in diagnostic test."
                    className="w-full px-3.5 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:animate-pulse"
                  >
                    {isSubmitting ? (
                      <span>Registering Enquiry...</span>
                    ) : (
                      <>
                        <span>Submit Admission Enquiry</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-center text-slate-500">
                  🔒 We respect your privacy. Contact information is strictly used for academic counseling at EduFlow Academy.
                </p>

              </form>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};
