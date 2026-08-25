import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Job } from '../../types';
import { JobCard } from '../../components/public/JobCard';
import {
  Briefcase,
  Building,
  Wrench,
  Search,
  CheckCircle2,
  Mail,
  ShieldCheck
} from 'lucide-react';

export const NonTeachingPositionsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    const loaded = StorageService.getJobs().filter(
      j => j.category === 'Non-Teaching' && (j.status === 'Published' || j.status === 'Closed')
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
      <section className="bg-gradient-to-r from-[#196741] via-[#279B63] to-[#123A63] text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <nav className="flex items-center gap-2 text-xs text-green-100">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white font-semibold">Non-Teaching Positions</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-green-100">
              <Briefcase className="w-4 h-4" />
              <span>Administrative, IT, Laboratory & Support Services</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Professional & Administrative Careers
            </h1>
            <p className="text-sm text-green-50 leading-relaxed">
              Power the day-to-day excellence of DYPIU. Discover rewarding roles in university administration, advanced campus networking, admissions outreach, laboratory management, and student affairs.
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
              placeholder="Search non-teaching roles (e.g. Network, Admissions, Lab)..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-[#DCE3EA] rounded-md text-xs sm:text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#279B63]"
            />
          </div>

          <div className="text-xs font-semibold text-[#279B63] bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
            {filteredJobs.length} Non-Teaching Positions Available
          </div>
        </div>

        {/* Job Cards */}
        {filteredJobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-[#DCE3EA] p-6">
            <Briefcase className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <h3 className="text-base font-bold text-[#123A63]">No non-teaching positions match your search</h3>
            <p className="text-xs text-[#5F6B7A] mt-1">Try searching for other keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredJobs.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {/* Operational Excellence Notice */}
        <div className="card-dypiu p-6 bg-[#F0FAF4] border-[#279B63]/30 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#279B63]">
            <ShieldCheck className="w-5 h-5" />
            <span>Working as Professional Staff at DYPIU</span>
          </div>
          <p className="text-xs text-[#5F6B7A] leading-relaxed">
            DYPIU offers structured career advancement, medical benefits, and professional development programs for all administrative, technical, and executive personnel. Applications undergo rigorous screening based on qualification, technical competencies, and professional track record.
          </p>
        </div>

        {/* Help CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-lg bg-white border border-[#DCE3EA]">
          <div className="flex items-center gap-3">
            <Mail className="w-6 h-6 text-[#279B63]" />
            <div>
              <div className="text-xs font-bold text-[#123A63]">Inquiries regarding administrative recruitment?</div>
              <div className="text-xs text-[#5F6B7A]">Contact HR Administrative Desk at hr.support@dypiu.ac.in</div>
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
