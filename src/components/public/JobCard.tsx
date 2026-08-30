import React from 'react';
import { Link } from 'react-router-dom';
import { Job } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { isJobClosed, isClosingSoon as computeClosingSoon } from '../../utils/jobStatus';
import { Building2, MapPin, Calendar, Clock, ArrowUpRight, GraduationCap, Briefcase, Users } from 'lucide-react';

interface JobCardProps {
  job: Job;
  variant?: 'default' | 'compact';
}

export const JobCard: React.FC<JobCardProps> = ({ job, variant = 'default' }) => {
  const isTeaching = job.category === 'Teaching';
  const isClosed = isJobClosed(job);
  const isClosingSoon = computeClosingSoon(job);

  // Deadline formatting
  const deadlineDate = new Date(job.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const applyUrl = `/apply/${job.id}/${isTeaching ? 'teaching' : 'non-teaching'}`;

  return (
    <div
      className={`card-dypiu relative flex flex-col justify-between overflow-hidden transition-all duration-200 hover:shadow-md ${
        isTeaching ? 'border-l-4 border-l-[#007D82]' : 'border-l-4 border-l-[#279B63]'
      } ${variant === 'compact' ? 'p-4' : 'p-5 sm:p-6'}`}
    >
      <div>
        {/* Top metadata row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                isTeaching
                  ? 'bg-teal-50 text-[#007D82] border border-teal-200'
                  : 'bg-emerald-50 text-[#279B63] border border-emerald-200'
              }`}
            >
              {isTeaching ? <GraduationCap className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
              {job.category}
            </span>
            <span className="text-xs text-[#5F6B7A] font-mono hidden sm:inline">{job.referenceNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            {isClosingSoon && !isClosed && (
              <StatusBadge status="Closing Soon" size="sm" />
            )}
            {isClosed ? (
              <StatusBadge status="Closed" size="sm" />
            ) : (
              <StatusBadge status="Published" size="sm" />
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-[#123A63] hover:text-[#007D82] transition-colors leading-snug mb-2">
          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
        </h3>

        {/* Institute & Department */}
        <div className="flex items-start gap-1.5 text-xs text-[#172033] font-medium mb-3">
          <Building2 className="w-4 h-4 text-[#007D82] flex-shrink-0 mt-0.5" />
          <span className="leading-tight">
            {job.institute} <span className="text-[#5F6B7A] font-normal">• {job.department}</span>
          </span>
        </div>

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4 py-3 my-2 border-y border-[#DCE3EA]/60 text-xs text-[#5F6B7A]">
          <div className="flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.employmentType}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.minExperience}+ Yrs Exp</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.positions} {job.positions === 1 ? 'Opening' : 'Openings'}</span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2 sm:col-span-3">
            <MapPin className="w-3.5 h-3.5 text-gray-400" />
            <span className="truncate">{job.location}</span>
          </div>
        </div>
      </div>

      {/* Footer & Actions */}
      <div className="mt-4 pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs">
          <Calendar className="w-3.5 h-3.5 text-[#5F6B7A]" />
          <span className="text-[#5F6B7A]">Deadline:</span>
          <span className={`font-semibold ${isClosingSoon ? 'text-[#E8892E]' : 'text-[#172033]'}`}>
            {formattedDeadline}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/jobs/${job.id}`}
            className="flex-1 sm:flex-initial btn-secondary text-xs py-2 px-3.5"
          >
            View Details
          </Link>

          {isClosed ? (
            <button
              disabled
              className="flex-1 sm:flex-initial px-3.5 py-2 text-xs font-semibold text-gray-400 bg-gray-100 border border-gray-200 rounded-md cursor-not-allowed"
            >
              Closed
            </button>
          ) : (
            <Link
              to={applyUrl}
              className={`flex-1 sm:flex-initial text-xs py-2 px-3.5 inline-flex items-center justify-center gap-1 font-semibold rounded-md text-white shadow-xs transition ${
                isTeaching
                  ? 'bg-[#007D82] hover:bg-[#00656A] active:bg-[#004F53]'
                  : 'bg-[#279B63] hover:bg-[#208152] active:bg-[#196741]'
              }`}
            >
              <span>Apply Now</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
