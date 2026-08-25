import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Job } from '../../types';
import { JobCard } from '../../components/public/JobCard';
import {
  GraduationCap,
  BookOpen,
  FlaskConical,
  Award,
  Sparkles,
  Search,
  CheckCircle2,
  Mail,
  ArrowRight
} from 'lucide-react';

export const TeachingPositionsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    const loaded = StorageService.getJobs().filter(
      j => j.category === 'Teaching' && (j.status === 'Published' || j.status === 'Closed')
    );
    setJobs(loaded);
  }, []);

  const filteredJobs = jobs.filter(
    j =>
      j.title.toLowerCase().includes(keyword.toLowerCase()) ||
      j.department.toLowerCase().includes(keyword.toLowerCase()) ||
      j.institute.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-16">
      {/* Category Hero */}
      <section className="bg-gradient-to-r from-[#004F53] via-[#007D82] to-[#123A63] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <nav className="flex items-center gap-2 text-xs text-[#C2EFF1]">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white font-semibold">Teaching Positions</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#C2EFF1]">
              <GraduationCap className="w-4 h-4" />
              <span>Academic & Research Faculty Recruitment</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Faculty & Research Opportunities
            </h1>
            <p className="text-sm text-teal-50 leading-relaxed">
              Join a vibrant community of scholars, researchers, and educators dedicated to advancing knowledge, shaping NEP 2020 educational paradigms, and inspiring the next generation.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="Search faculty roles (e.g. Professor, AI, Biotech)..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-[#DCE3EA] rounded-md text-xs sm:text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#007D82]"
            />
          </div>

          <div className="text-xs font-semibold text-[#007D82] bg-teal-50 px-3 py-1.5 rounded-full border border-teal-200">
            {filteredJobs.length} Teaching Positions Available
          </div>
        </div>

        {/* Job Cards */}
        {filteredJobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-[#DCE3EA] p-6">
            <GraduationCap className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <h3 className="text-base font-bold text-[#123A63]">No teaching positions match your search</h3>
            <p className="text-xs text-[#5F6B7A] mt-1">Try searching for other schools or keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredJobs.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {/* Teaching Eligibility Information Box */}
        <div className="card-dypiu p-6 bg-[#F0F8F9] border-[#007D82]/30 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#007D82]">
            <Award className="w-5 h-5" />
            <span>Faculty Qualifications & Norms at DYPIU</span>
          </div>
          <p className="text-xs text-[#5F6B7A] leading-relaxed">
            All teaching appointments at Dr. D. Y. Patil International University strictly adhere to University Grants Commission (UGC) and All India Council for Technical Education (AICTE) regulations 2018/2026. Applicants must hold relevant Ph.D. degrees with proven research publications in SCI/Scopus indexed journals.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-[#172033]">
            <div className="flex items-center gap-2 bg-white p-3 rounded border border-teal-200/60">
              <CheckCircle2 className="w-4 h-4 text-[#007D82] flex-shrink-0" />
              <span>Ph.D. Mandatory for Core Faculty</span>
            </div>
            <div className="flex items-center gap-2 bg-white p-3 rounded border border-teal-200/60">
              <CheckCircle2 className="w-4 h-4 text-[#007D82] flex-shrink-0" />
              <span>7th Pay Commission Pay Scales</span>
            </div>
            <div className="flex items-center gap-2 bg-white p-3 rounded border border-teal-200/60">
              <CheckCircle2 className="w-4 h-4 text-[#007D82] flex-shrink-0" />
              <span>Annual Seed Research Grants</span>
            </div>
          </div>
        </div>

        {/* Help CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-lg bg-white border border-[#DCE3EA]">
          <div className="flex items-center gap-3">
            <Mail className="w-6 h-6 text-[#007D82]" />
            <div>
              <div className="text-xs font-bold text-[#123A63]">Need assistance with academic applications?</div>
              <div className="text-xs text-[#5F6B7A]">Contact Academic Recruitment Cell at faculty.recruitment@dypiu.ac.in</div>
            </div>
          </div>
          <Link to="/contact" className="btn-secondary text-xs py-2 px-4 whitespace-nowrap">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
};
