import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  Building,
  Target,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-12 pb-16">
      {/* Hero Header */}
      <section className="bg-gradient-to-r from-[#0E2E4F] to-[#123A63] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#C2EFF1]">
            <Award className="w-4 h-4 text-[#E8892E]" />
            <span>Excellence in Higher Education</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            About DYPIU & Recruitment Portal
          </h1>
          <p className="text-sm sm:text-base text-gray-200 leading-relaxed max-w-2xl mx-auto">
            Dr. D. Y. Patil International University, Pune is dedicated to fostering world-class academic leadership, interdisciplinary research, and progressive societal development.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-sm text-[#172033]">
        {/* University Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#007D82]">
              Our Foundation
            </span>
            <h2 className="text-2xl font-extrabold text-[#123A63]">
              Fostering Interdisciplinary Learning & Innovation
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6B7A] leading-relaxed">
              Established under the Government of Maharashtra Act and recognized by the UGC, DYPIU offers a comprehensive ecosystem across Engineering, Liberal Arts, Sciences, Management, and Biotechnology.
            </p>
            <p className="text-xs sm:text-sm text-[#5F6B7A] leading-relaxed">
              Our pedagogy seamlessly integrates experiential laboratories, design thinking, research publications, and corporate partnerships to prepare globally competent scholars and professionals.
            </p>
          </div>

          <div className="bg-[#F0F5FA] p-6 rounded-xl border border-[#B4CCE4] space-y-4">
            <h3 className="font-bold text-base text-[#123A63] flex items-center gap-2">
              <Target className="w-5 h-5 text-[#007D82]" />
              Strategic Institutional Pillars
            </h3>
            <ul className="space-y-3 text-xs text-[#172033]">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#007D82] mt-1.5 flex-shrink-0" />
                <span><strong>NEP 2020 Aligned:</strong> Multi-disciplinary academic structures and flexible credit choices.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#007D82] mt-1.5 flex-shrink-0" />
                <span><strong>High-Impact Research:</strong> Focus on AI, Synthetic Biology, Clean Energy, and Computational Media.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#007D82] mt-1.5 flex-shrink-0" />
                <span><strong>Faculty Empowerment:</strong> Generous seed research grants, conference travel support, and doctoral mentorship awards.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Portal Purpose */}
        <div className="card-dypiu p-6 sm:p-8 bg-white space-y-4">
          <h3 className="text-xl font-bold text-[#123A63]">
            The Official DYPIU Recruitment Platform
          </h3>
          <p className="text-xs sm:text-sm text-[#5F6B7A] leading-relaxed">
            The DYPIU Recruitment Portal replaces legacy, email-based recruitment channels with an integrated, highly transparent platform. It provides candidates with immediate status updates and gives university scrutiny committees robust tools to evaluate dossiers, maintain compliance under India's Digital Personal Data Protection Act (DPDP Act 2023), and assemble world-class faculties.
          </p>
          <div className="pt-2 flex gap-3">
            <Link to="/careers" className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-1.5">
              <span>Explore Current Vacancies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/contact" className="btn-secondary text-xs py-2.5 px-4">
              Contact Recruitment Cell
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
