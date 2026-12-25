import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, GraduationCap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Brand & Philosophy */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-serif text-lg font-bold">
                <GraduationCap size={20} />
              </span>
              <span className="text-xl font-bold font-serif text-white tracking-tight">
                EduFlow
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Building Strong Foundations for a Brighter Future. Dedicated academic guidance for Classes 6 to 10 in Mathematics, Science, English, and Social Science.
            </p>
            <div className="pt-2 text-xs text-amber-400 font-medium flex items-center gap-1.5">
              <span>Affiliated curriculum coverage for CBSE & ICSE Boards</span>
            </div>
          </div>

          {/* Quick Academic Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              Classes & Programs
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">Class 6 — Foundation Basics</Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">Class 7 — Academic Accelerator</Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">Class 8 — High School Catalyst</Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">Class 9 — Pre-Board Intensive</Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">Class 10 — Board Pinnacle Series</Link>
              </li>
            </ul>
          </div>

          {/* Institute Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              Institute
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">Teaching Philosophy & Values</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">Faculty & Mentor Profiles</Link>
              </li>
              <li>
                <Link to="/enquiry" className="hover:text-white transition-colors">Admission Enquiry & Counseling</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Student & Faculty Portals</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details & Visiting Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              Campus & Visiting Hours
            </h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-500 mt-1 shrink-0" />
                <span className="leading-snug">
                  EduFlow Academic Complex, 2nd Floor, Vidya Vihar, Near Central Park, Sector 4
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>+91 98765 43210 / +91 98123 45678</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <span>support@eduflow.demo</span>
              </div>
              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-amber-500 mt-1 shrink-0" />
                <span className="text-xs text-slate-400">
                  Mon – Sat: 7:00 AM – 8:00 PM<br />
                  Sunday Counseling: 9:00 AM – 1:00 PM
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} EduFlow Academy. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Academic Excellence & Discipline</span>
            <span>·</span>
            <span>Class 6 to 10 Mentorship</span>
            <span>·</span>
            <span>CBSE & State Board Aligned</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
