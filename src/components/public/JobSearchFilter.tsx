import React, { useState } from 'react';
import { Search, Building, Briefcase, MapPin, X, SlidersHorizontal } from 'lucide-react';
import { INSTITUTES_AND_DEPARTMENTS } from '../../data/mockData';

interface JobSearchFilterProps {
  onSearch: (filters: {
    keyword: string;
    institute: string;
    category: string;
    employmentType: string;
  }) => void;
  initialKeyword?: string;
  initialInstitute?: string;
  initialCategory?: string;
  initialEmploymentType?: string;
}

export const JobSearchFilter: React.FC<JobSearchFilterProps> = ({
  onSearch,
  initialKeyword = '',
  initialInstitute = 'All',
  initialCategory = 'All',
  initialEmploymentType = 'All'
}) => {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [institute, setInstitute] = useState(initialInstitute);
  const [category, setCategory] = useState(initialCategory);
  const [employmentType, setEmploymentType] = useState(initialEmploymentType);

  const institutesList = Object.keys(INSTITUTES_AND_DEPARTMENTS);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ keyword, institute, category, employmentType });
  };

  const handleClear = () => {
    setKeyword('');
    setInstitute('All');
    setCategory('All');
    setEmploymentType('All');
    onSearch({ keyword: '', institute: 'All', category: 'All', employmentType: 'All' });
  };

  const isFiltered = keyword !== '' || institute !== 'All' || category !== 'All' || employmentType !== 'All';

  return (
    <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-4 sm:p-6">
      <form onSubmit={handleSubmit}>
        {/* Top Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#DCE3EA]/60">
          <div className="flex items-center gap-1 sm:gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5F6B7A] mr-1 hidden sm:inline">
              Category:
            </span>
            {['All', 'Teaching', 'Non-Teaching'].map(cat => (
              <button
                type="button"
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  onSearch({ keyword, institute, category: cat, employmentType });
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  category === cat
                    ? 'bg-[#123A63] text-white shadow-xs'
                    : 'bg-gray-100 text-[#5F6B7A] hover:bg-gray-200'
                }`}
              >
                {cat === 'All' ? 'All Vacancies' : cat}
              </button>
            ))}
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C94949] hover:text-red-700 transition"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider mb-1">
              Position or Keyword
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                placeholder="e.g. Professor, AI, Network..."
                className="w-full pl-9 pr-3 py-2 bg-gray-50/50 border border-[#DCE3EA] rounded-md text-xs sm:text-sm text-[#172033] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#007D82] focus:bg-white"
              />
            </div>
          </div>

          {/* Institute */}
          <div>
            <label className="block text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider mb-1">
              School / Institute
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
              <select
                value={institute}
                onChange={e => setInstitute(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50/50 border border-[#DCE3EA] rounded-md text-xs sm:text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#007D82] focus:bg-white"
              >
                <option value="All">All Schools & Institutes</option>
                {institutesList.map(inst => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Employment Type */}
          <div>
            <label className="block text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider mb-1">
              Employment Type
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
              <select
                value={employmentType}
                onChange={e => setEmploymentType(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50/50 border border-[#DCE3EA] rounded-md text-xs sm:text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#007D82] focus:bg-white"
              >
                <option value="All">All Employment Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract / Fellowship</option>
                <option value="Adjunct">Adjunct Faculty</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-end">
            <button
              type="submit"
              className="btn-teal w-full py-2 sm:py-2.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Search Opportunities</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
