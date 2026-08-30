import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/storageService';
import { Application, ApplicationStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  FileCheck2,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  Calendar,
  Building
} from 'lucide-react';

export const MyApplicationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const all = StorageService.getApplications();
    const userApps = all.filter(
      a =>
        a.applicantId === currentUser.id ||
        (!!currentUser.email && a.applicantEmail.toLowerCase() === currentUser.email.toLowerCase())
    );
    // Only ever show the current applicant's own submissions.
    setApplications(userApps);
  }, [currentUser]);

  const filtered = applications.filter(app => {
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesQuery =
      app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const statuses = ['All', 'Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">My Recruitment Applications</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Track and manage all your submitted candidatures and ongoing recruitment stages.
          </p>
        </div>
        <Link to="/careers" className="btn-primary text-xs py-2 px-3.5 whitespace-nowrap self-start sm:self-auto">
          Explore More Openings
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {statuses.map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-[#123A63] text-white'
                    : 'bg-gray-100 text-[#5F6B7A] hover:bg-gray-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search reference or title..."
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-[#DCE3EA] rounded-md text-xs text-[#172033] focus:outline-none focus:ring-1 focus:ring-[#007D82]"
            />
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileCheck2 className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#123A63]">No applications found</h3>
            <p className="text-xs text-[#5F6B7A]">No submissions match your current search and filter settings.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#DCE3EA]">
            {filtered.map(app => (
              <div key={app.id} className="p-5 sm:p-6 hover:bg-[#F0F5FA]/40 transition space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#123A63] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {app.referenceNumber}
                      </span>
                      <span className="text-[11px] font-bold text-[#5F6B7A] uppercase">
                        {app.jobCategory}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#123A63] leading-snug">
                      <Link to={`/applicant/applications/${app.id}`} className="hover:text-[#007D82]">
                        {app.jobTitle}
                      </Link>
                    </h3>

                    <div className="flex items-center gap-2 text-xs text-[#5F6B7A]">
                      <Building className="w-3.5 h-3.5 text-[#007D82]" />
                      <span>{app.institute} • {app.department}</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                    <StatusBadge status={app.status} size="md" />
                    <div className="text-[11px] text-[#5F6B7A] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span>Applied: {app.appliedAt}</span>
                    </div>
                  </div>
                </div>

                {/* Candidate note snippet if available */}
                {app.statusHistory.length > 1 && (
                  <div className="p-2.5 rounded bg-gray-50 text-[11px] text-[#5F6B7A] border border-gray-100 flex items-start gap-2">
                    <span className="font-semibold text-[#123A63]">Latest Update:</span>
                    <span>{app.statusHistory[app.statusHistory.length - 1].note}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between border-t border-gray-100 text-xs">
                  <span className="text-[#5F6B7A] text-[11px]">
                    {app.documents.length} Document(s) Attached
                  </span>
                  <Link
                    to={`/applicant/applications/${app.id}`}
                    className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                  >
                    <span>View Application Journey</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
