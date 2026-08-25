import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { MapPin, Mail, Phone, ExternalLink, ShieldCheck, Award } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-[#0B233D] text-white border-t border-[#123A63] pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#123A63]/60">
          {/* Column 1: Institutional Brand */}
          <div className="space-y-4">
            <Logo variant="white" />
            <p className="text-xs text-gray-300 leading-relaxed">
              Dr. D. Y. Patil International University (DYPIU), Pune is a premier state-private university recognized by UGC, fostering interdisciplinary research, academic excellence, and holistic leadership.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#16A6B6] font-medium pt-1">
              <Award className="w-4 h-4 text-[#E8892E]" />
              <span>Approved by UGC • Govt. of Maharashtra</span>
            </div>
          </div>

          {/* Column 2: Quick Recruitment Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#C2EFF1] uppercase tracking-wider">
              Recruitment Portal
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <Link to="/" className="hover:text-white transition">Home</Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-white transition">All Open Vacancies</Link>
              </li>
              <li>
                <Link to="/teaching-positions" className="hover:text-white transition">Teaching Positions</Link>
              </li>
              <li>
                <Link to="/non-teaching-positions" className="hover:text-white transition">Non-Teaching Positions</Link>
              </li>
              <li>
                <Link to="/track-application" className="hover:text-white transition">Track Submitted Application</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">Applicant Account Login</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: University Schools */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#C2EFF1] uppercase tracking-wider">
              Schools & Institutes
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <Link to="/careers?institute=School%20of%20Engineering%20%26%20Technology" className="hover:text-white transition">
                  School of Engineering & Tech
                </Link>
              </li>
              <li>
                <Link to="/careers?institute=School%20of%20Liberal%20Arts%20%26%20Humanities" className="hover:text-white transition">
                  School of Liberal Arts
                </Link>
              </li>
              <li>
                <Link to="/careers?institute=School%20of%20Sciences" className="hover:text-white transition">
                  School of Sciences
                </Link>
              </li>
              <li>
                <Link to="/careers?institute=School%20of%20Management%20%26%20Commerce" className="hover:text-white transition">
                  School of Management
                </Link>
              </li>
              <li>
                <Link to="/careers?institute=Centre%20for%20Innovation%20%26%20Research" className="hover:text-white transition">
                  Centre for Innovation & Research
                </Link>
              </li>
              <li>
                <a
                  href="https://www.dypiu.ac.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#16A6B6] hover:text-white transition mt-1"
                >
                  <span>DYPIU Official Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Recruitment Helpdesk */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#C2EFF1] uppercase tracking-wider">
              Recruitment Helpdesk
            </h4>
            <div className="space-y-2.5 text-xs text-gray-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#16A6B6] flex-shrink-0 mt-0.5" />
                <span>Sector 29, Nigdi Pradhikaran, Akurdi, Pune, Maharashtra 411044, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#16A6B6] flex-shrink-0" />
                <a href="mailto:careers@dypiu.ac.in" className="hover:text-white transition">careers@dypiu.ac.in</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#16A6B6] flex-shrink-0" />
                <span>+91 20 2765 3054 / 58</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="p-2.5 rounded bg-[#123A63]/50 border border-[#123A63] text-[11px] text-gray-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#279B63] flex-shrink-0" />
                <span>DPDP Act 2023 Compliant Recruitment Data Processing</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <div>
            © {new Date().getFullYear()} Dr. D. Y. Patil International University, Pune. All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/about" className="hover:text-gray-200 transition">About Portal</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-gray-200 transition">Contact HR</Link>
            <span>•</span>
            <span className="text-gray-500">Recruitment Portal v1.0 Production Release</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
