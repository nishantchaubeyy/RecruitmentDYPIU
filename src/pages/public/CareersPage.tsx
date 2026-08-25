import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Job } from '../../types';
import { JobCard } from '../../components/public/JobCard';
import { INSTITUTES_AND_DEPARTMENTS } from '../../data/mockData';
import {
  Search,
  SlidersHorizontal,
  X,
  Building,
  GraduationCap,
  Briefcase,
  Clock,
  ArrowUpDown,
  Filter
} from 'lucide-react';

export const CareersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);

  // Filter States
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [institute, setInstitute] = useState(searchParams.get('institute') || 'All');
  const [employmentType, setEmploymentType] = useState(searchParams.get('type') || 'All');
  const [experienceRange, setExperienceRange] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const institutesList = Object.keys(INSTITUTES_AND_DEPARTMENTS);

  useEffect(() => {
    const loaded = StorageService.getJobs().filter(j => j.status === 'Published' || j.status === 'Closed');
    setJobs(loaded);
  }, []);

  useEffect(() => {
    let result = [...jobs];

    if (keyword) {
      const q = keyword.toLowerCase();
      result = result.filter(
        j =>
          j.title.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q) ||
          j.skills.some(s => s.toLowerCase().includes(q)) ||
          j.overview.toLowerCase().includes(q)
      );
    }

    if (category !== 'All') {
      result = result.filter(j => j.category === category);
    }

    if (institute !== 'All') {
      result = result.filter(j => j.institute === institute);
    }

    if (employmentType !== 'All') {
      result = result.filter(j => j.employmentType === employmentType);
    }

    if (experienceRange === 'entry') {
      result = result.filter(j => j.minExperience <= 2);
    } else if (experienceRange === 'mid') {
      result = result.filter(j => j.minExperience >= 3 && j.minExperience <= 7);
    } else if (experienceRange === 'senior') {
      result = result.filter(j => j.minExperience >= 8);
    }

    // Sort
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime());
    } else if (sortBy === 'deadline') {
      result.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
    } else if (sortBy === 'positions') {
      result.sort((a, b) => b.positions - a.positions);
    }

    setFilteredJobs(result);
  }, [jobs, keyword, category, institute, employmentType, experienceRange, sortBy]);

  const clearFilters = () => {
    setKeyword('');
    setCategory('All');
    setInstitute('All');
    setEmploymentType('All');
    setExperienceRange('All');
    setSearchParams({});
  };

  const isFiltered = keyword || category !== 'All' || institute !== 'All' || employmentType !== 'All' || experienceRange !== 'All';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#5F6B7A] mb-4">
        <Link to="/" className="hover:text-[#123A63]">Home</Link>
        <span>/</span>
        <span className="text-[#123A63] font-semibold">Career Opportunities</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE3EA]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123A63]">
            Career Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-[#5F6B7A] mt-1">
            Discover active Teaching and Non-Teaching recruitment across Dr. D. Y. Patil International University.
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="flex-1 btn-secondary text-xs py-2 flex items-center justify-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters {isFiltered && '• Active'}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-6">
        {/* Left Desktop Filter Sidebar */}
        <aside className="hidden md:block md:col-span-1 space-y-6">
          <div className="bg-white rounded-lg border border-[#DCE3EA] p-5 shadow-xs sticky top-28 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCE3EA]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#007D82]" />
                Filter Vacancies
              </h3>
              {isFiltered && (
                <button
                  onClick={clearFilters}
                  className="text-[11px] font-semibold text-[#C94949] hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Keyword */}
            <div>
              <label className="form-label">Search Keyword</label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  placeholder="Title, skill, department..."
                  className="form-input pl-9 text-xs"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="form-label">Position Category</label>
              <div className="space-y-1.5">
                {[
                  { value: 'All', label: 'All Categories' },
                  { value: 'Teaching', label: 'Teaching Positions' },
                  { value: 'Non-Teaching', label: 'Non-Teaching Positions' }
                ].map(opt => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 text-xs text-[#172033] cursor-pointer hover:text-[#123A63]"
                  >
                    <input
                      type="radio"
                      name="category"
                      value={opt.value}
                      checked={category === opt.value}
                      onChange={() => setCategory(opt.value)}
                      className="text-[#007D82] focus:ring-[#007D82]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* School / Institute */}
            <div>
              <label className="form-label">School / Institute</label>
              <select
                value={institute}
                onChange={e => setInstitute(e.target.value)}
                className="form-input text-xs"
              >
                <option value="All">All Schools & Centers</option>
                {institutesList.map(inst => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </select>
            </div>

            {/* Employment Type */}
            <div>
              <label className="form-label">Employment Type</label>
              <select
                value={employmentType}
                onChange={e => setEmploymentType(e.target.value)}
                className="form-input text-xs"
              >
                <option value="All">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract / Fellowship</option>
                <option value="Adjunct">Adjunct Faculty</option>
              </select>
            </div>

            {/* Experience Range */}
            <div>
              <label className="form-label">Experience Required</label>
              <select
                value={experienceRange}
                onChange={e => setExperienceRange(e.target.value)}
                className="form-input text-xs"
              >
                <option value="All">Any Experience</option>
                <option value="entry">Entry / Junior (0 - 2 yrs)</option>
                <option value="mid">Mid Level (3 - 7 yrs)</option>
                <option value="senior">Senior / Leadership (8+ yrs)</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Right Results Column */}
        <section className="md:col-span-3 space-y-4">
          {/* Controls bar */}
          <div className="bg-white p-3.5 rounded-lg border border-[#DCE3EA] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-[#5F6B7A] font-medium">
              Showing <span className="font-bold text-[#123A63]">{filteredJobs.length}</span> positions
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#5F6B7A] flex items-center gap-1">
                <ArrowUpDown className="w-3 h-3" />
                Sort By:
              </span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-gray-50 border border-[#DCE3EA] rounded px-2.5 py-1 text-xs font-semibold text-[#172033] focus:ring-1 focus:ring-[#007D82]"
              >
                <option value="newest">Recently Posted</option>
                <option value="deadline">Application Deadline</option>
                <option value="positions">Number of Openings</option>
              </select>
            </div>
          </div>

          {/* Cards List */}
          {filteredJobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#DCE3EA] p-12 text-center space-y-3">
              <Search className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-[#123A63]">No open vacancies match your criteria</h3>
              <p className="text-xs text-[#5F6B7A] max-w-sm mx-auto">
                Try clearing some filters or searching for broader terms such as "Professor", "Engineer", or "Admissions".
              </p>
              <button
                onClick={clearFilters}
                className="btn-outline-navy text-xs py-1.5 px-3 mt-2"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredJobs.map(job => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <div className="bg-white w-full max-w-md rounded-t-xl sm:rounded-xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-bold text-sm text-[#123A63]">Filter Vacancies</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="form-label">Search Keyword</label>
                <input
                  type="text"
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">School / Institute</label>
                <select
                  value={institute}
                  onChange={e => setInstitute(e.target.value)}
                  className="form-input text-xs"
                >
                  <option value="All">All Schools & Centers</option>
                  {institutesList.map(inst => (
                    <option key={inst} value={inst}>{inst}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="form-input text-xs"
                >
                  <option value="All">All Categories</option>
                  <option value="Teaching">Teaching Positions</option>
                  <option value="Non-Teaching">Non-Teaching Positions</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-200 flex gap-2">
              <button
                onClick={clearFilters}
                className="flex-1 btn-secondary text-xs py-2.5"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 btn-primary text-xs py-2.5"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
