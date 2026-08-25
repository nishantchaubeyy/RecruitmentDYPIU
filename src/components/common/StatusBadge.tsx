import React from 'react';
import { ApplicationStatus, JobStatus } from '../../types';

interface StatusBadgeProps {
  status: ApplicationStatus | JobStatus | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', className = '' }) => {
  let badgeStyles = 'bg-gray-100 text-gray-700 border-gray-200';
  let dotColor = 'bg-gray-400';

  // Application Statuses
  switch (status) {
    case 'Draft':
      badgeStyles = 'bg-slate-100 text-slate-700 border-slate-200';
      dotColor = 'bg-slate-400';
      break;
    case 'Submitted':
      badgeStyles = 'bg-blue-50 text-[#123A63] border-blue-200';
      dotColor = 'bg-[#123A63]';
      break;
    case 'Under Review':
      badgeStyles = 'bg-teal-50 text-[#007D82] border-teal-200';
      dotColor = 'bg-[#007D82]';
      break;
    case 'Shortlisted':
      badgeStyles = 'bg-emerald-50 text-[#196741] border-emerald-200';
      dotColor = 'bg-[#279B63]';
      break;
    case 'Interview Scheduled':
      badgeStyles = 'bg-indigo-50 text-indigo-800 border-indigo-200';
      dotColor = 'bg-indigo-600';
      break;
    case 'Interview Completed':
      badgeStyles = 'bg-cyan-50 text-[#0E707E] border-cyan-200';
      dotColor = 'bg-[#16A6B6]';
      break;
    case 'Selected':
      badgeStyles = 'bg-green-100 text-green-900 border-green-300 font-semibold';
      dotColor = 'bg-green-600';
      break;
    case 'Waitlisted':
      badgeStyles = 'bg-amber-50 text-amber-800 border-amber-200';
      dotColor = 'bg-amber-500';
      break;
    case 'Not Selected':
    case 'Rejected':
      badgeStyles = 'bg-red-50 text-red-700 border-red-200';
      dotColor = 'bg-red-500';
      break;

    // Job Statuses
    case 'Published':
      badgeStyles = 'bg-emerald-50 text-emerald-800 border-emerald-200';
      dotColor = 'bg-emerald-500';
      break;
    case 'Closing Soon':
      badgeStyles = 'bg-orange-50 text-[#A7580E] border-orange-200 font-semibold';
      dotColor = 'bg-[#E8892E] animate-pulse';
      break;
    case 'Closed':
      badgeStyles = 'bg-gray-100 text-gray-600 border-gray-200';
      dotColor = 'bg-gray-400';
      break;
    case 'Archived':
      badgeStyles = 'bg-zinc-100 text-zinc-500 border-zinc-200';
      dotColor = 'bg-zinc-400';
      break;
    default:
      break;
  }

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium whitespace-nowrap shadow-2xs ${sizeClasses[size]} ${badgeStyles} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  );
};
