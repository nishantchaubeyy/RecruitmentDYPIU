import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Job } from '../../types';
import { JobCard } from '../../components/public/JobCard';
import { JobSearchFilter } from '../../components/public/JobSearchFilter';
import {
  GraduationCap,
  Briefcase,
  Search,
  FileCheck2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  BookOpen,
  FlaskConical,
  Users2,
  TrendingUp,
  Landmark,
  CheckCircle2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);

  useEffect(() => {
    const loadedJobs = StorageService.getJobs().filter(j => j.status === 'Published');
    setJobs(loadedJobs);
    setFilteredJobs(loadedJobs);
  }, []);

  const handleSearch = (filters: {
    keyword: string;
    institute: string;
    category: string;
    employmentType: string;
  }) => {
    let result = jobs;

    if (filters.keyword) {
      const q = filters.keyword.toLowerCase();
      result = result.filter(
        j =>
          j.title.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q) ||
          j.skills.some(s => s.toLowerCase().includes(q)) ||
          j.overview.toLowerCase().includes(q)
      );
    }

    if (filters.institute !== 'All') {
      result = result.filter(j => j.institute === filters.institute);
    }

    if (filters.category !== 'All') {
      result = result.filter(j => j.category === filters.category);
    }

    if (filters.employmentType !== 'All') {
      result = result.filter(j => j.employmentType === filters.employmentType);
    }

    setFilteredJobs(result);
  };

  const teachingCount = jobs.filter(j => j.category === 'Teaching').length;
  const nonTeachingCount = jobs.filter(j => j.category === 'Non-Teaching').length;

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section — Full-bleed campus photo */}
      <section className="relative w-full overflow-hidden" style={{ height: 'min(85vh, 640px)' }}>
        {/* Full-bleed campus photo */}
        <img
          src="/MAINHEROPHOTO.jpeg"
          alt="D Y Patil International University campus"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Very subtle dark vignette at bottom to anchor the tagline */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />

        {/* ── Tagline — bottom-center ────────────────────────────────── */}
        <div className="absolute bottom-10 left-0 right-0 flex justify-center px-4">
          <p
            className="text-white text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] text-center select-none"
            style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", letterSpacing: '0.01em' }}
          >
            Think&nbsp;.&nbsp; Thrive&nbsp;.&nbsp; Transform.
          </p>
        </div>
      </section>

      {/* 2. Announcement Marquee Bar (DYPIU-style) */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center bg-[#ededed] rounded-[10px] h-[48px] overflow-hidden">
          {/* Fixed Left Badge */}
          <div
            className="flex items-center gap-2.5 px-5 h-full rounded-lg text-white font-semibold text-[15px] whitespace-nowrap flex-shrink-0 z-[2]"
            style={{
              background: 'linear-gradient(90deg, #8B1D3B 0%, #E0526B 100%)',
              boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
            }}
          >
            {/* Megaphone icon */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>Announcement</span>
          </div>

          {/* Scrolling Marquee Area */}
          <div className="flex-1 overflow-hidden flex items-center h-full group">
            <div
              className="flex items-center whitespace-nowrap group-hover:[animation-play-state:paused]"
              style={{
                animation: 'marquee-scroll 20s linear infinite'
              }}
            >
              {/* First set */}
              <span className="text-[14.5px] font-semibold text-[#222] tracking-wide uppercase">EXPLORE OPPORTUNITIES AT DYPIU</span>
              <span className="mx-5 text-[#008670] text-[16px]">•</span>
              <span className="text-[14.5px] font-semibold text-[#222] tracking-wide uppercase">BUILD YOUR CAREER</span>
              <span className="mx-5 text-[#008670] text-[16px]">•</span>
              <span className="text-[14.5px] font-semibold text-[#222] tracking-wide uppercase">JOIN OUR ACADEMIC &amp; PROFESSIONAL COMMUNITY</span>
              <span className="mx-5 text-[#008670] text-[16px]">•</span>

              {/* Duplicate set for seamless loop */}
              <span className="text-[14.5px] font-semibold text-[#222] tracking-wide uppercase">EXPLORE OPPORTUNITIES AT DYPIU</span>
              <span className="mx-5 text-[#008670] text-[16px]">•</span>
              <span className="text-[14.5px] font-semibold text-[#222] tracking-wide uppercase">BUILD YOUR CAREER</span>
              <span className="mx-5 text-[#008670] text-[16px]">•</span>
              <span className="text-[14.5px] font-semibold text-[#222] tracking-wide uppercase">JOIN OUR ACADEMIC &amp; PROFESSIONAL COMMUNITY</span>
              <span className="mx-5 text-[#008670] text-[16px]">•</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Job Search Panel */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <JobSearchFilter onSearch={handleSearch} />
      </div>

      {/* 4. Category Feature Panels */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Teaching Roles Card */}
          <div className="card-dypiu p-6 sm:p-8 bg-gradient-to-br from-white to-[#F0F8F9] border-[#007D82]/20 hover:border-[#007D82] transition-all flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#007D82]/10 border border-[#007D82]/20 flex items-center justify-center text-[#007D82] group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#007D82]/10 text-[#007D82]">
                  {teachingCount} Active Openings
                </span>
              </div>
              <h3 className="text-2xl font-bold text-[#123A63] mb-2">Teaching Positions</h3>
              <p className="text-xs sm:text-sm text-[#5F6B7A] leading-relaxed mb-6">
                Explore faculty, professorship, postdoctoral fellowship, and academic research positions across DYPIU schools and specialized research centers.
              </p>
            </div>
            <Link
              to="/careers?category=Teaching"
              className="btn-teal inline-flex items-center justify-between px-5 py-2.5 text-sm font-semibold rounded-md shadow-xs group"
            >
              <span>Explore Teaching Roles</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Non-Teaching Roles Card */}
          <div className="card-dypiu p-6 sm:p-8 bg-gradient-to-br from-white to-[#F0FAF4] border-[#279B63]/20 hover:border-[#279B63] transition-all flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#279B63]/10 border border-[#279B63]/20 flex items-center justify-center text-[#279B63] group-hover:scale-105 transition-transform">
                  <Briefcase className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#279B63]/10 text-[#279B63]">
                  {nonTeachingCount} Active Openings
                </span>
              </div>
              <h3 className="text-2xl font-bold text-[#123A63] mb-2">Non-Teaching Positions</h3>
              <p className="text-xs sm:text-sm text-[#5F6B7A] leading-relaxed mb-6">
                Discover administrative, IT infrastructure, laboratory operations, admissions counseling, and student affairs careers supporting university excellence.
              </p>
            </div>
            <Link
              to="/careers?category=Non-Teaching"
              className="inline-flex items-center justify-between px-5 py-2.5 text-sm font-semibold rounded-md text-white bg-[#279B63] hover:bg-[#208152] active:bg-[#196741] shadow-xs group transition"
            >
              <span>Explore Non-Teaching Roles</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Current Opportunities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#007D82] mb-1">
              Active Vacancies
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123A63]">
              Current Opportunities
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6B7A] mt-1">
              Browse active recruitments across DYPIU institutes, schools, and central departments.
            </p>
          </div>
          <Link
            to="/careers"
            className="btn-outline-navy text-xs py-2 px-4 inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>View All {jobs.length} Positions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-[#DCE3EA] p-8">
            <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#123A63]">No positions found</h3>
            <p className="text-xs text-[#5F6B7A] mt-1">Try relaxing your search terms or filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredJobs.slice(0, 6).map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Why Work at DYPIU */}
      <section className="bg-white border-y border-[#DCE3EA] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#007D82]">
              Institutional Excellence
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123A63] mt-1">
              Build a Meaningful Career at DYPIU
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6B7A] mt-2">
              Empowering faculty, researchers, and professional staff with an inspiring, well-resourced academic environment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="p-5 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#123A63]/10 flex items-center justify-center text-[#123A63]">
                <BookOpen className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-[#123A63]">Academic Excellence</h4>
              <p className="text-xs text-[#5F6B7A] leading-relaxed">
                UGC-recognized university fostering cutting-edge pedagogy and NEP 2020 interdisciplinary curriculum.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#007D82]/10 flex items-center justify-center text-[#007D82]">
                <FlaskConical className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-[#123A63]">Innovation & Research</h4>
              <p className="text-xs text-[#5F6B7A] leading-relaxed">
                Dedicated funding, state-of-the-art research instrumentation, and global industry partnerships.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#279B63]/10 flex items-center justify-center text-[#279B63]">
                <Users2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-[#123A63]">Collaborative Culture</h4>
              <p className="text-xs text-[#5F6B7A] leading-relaxed">
                A warm, inclusive campus community that celebrates diversity and collegial governance.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#E8892E]/10 flex items-center justify-center text-[#E8892E]">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-[#123A63]">Professional Growth</h4>
              <p className="text-xs text-[#5F6B7A] leading-relaxed">
                Sponsorship for international conferences, faculty development programs, and leadership pathways.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#123A63]/10 flex items-center justify-center text-[#123A63]">
                <Landmark className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-[#123A63]">Modern Campus</h4>
              <p className="text-xs text-[#5F6B7A] leading-relaxed">
                Smart classrooms, high-speed Wi-Fi 6, advanced computing clusters, and scenic Akurdi campus.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. About DYPIU Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#123A63] via-[#007D82] to-[#279B63] text-white rounded-2xl p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C2EFF1]">
              About Dr. D. Y. Patil International University
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              A Legacy of Educational Leadership in Pune
            </h2>
            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
              D. Y. Patil International University, Pune is committed to academic rigor, pioneering innovation, and the holistic development of future-ready professionals. The Recruitment Portal connects passionate educators and specialists directly with our institutional mission.
            </p>
          </div>
          <div className="flex-shrink-0 flex flex-col sm:flex-row gap-3">
            <Link
              to="/about"
              className="px-5 py-3 rounded-md text-xs font-bold bg-white text-[#123A63] hover:bg-gray-100 transition shadow-sm text-center"
            >
              Learn More About DYPIU
            </Link>
            <Link
              to="/careers"
              className="px-5 py-3 rounded-md text-xs font-bold bg-[#007D82] text-white hover:bg-[#00656A] transition shadow-sm text-center"
            >
              View Open Positions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
