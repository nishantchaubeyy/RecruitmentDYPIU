import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Job, JobStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  Briefcase,
  PlusCircle,
  Search,
  Filter,
  Copy,
  Edit,
  Eye,
  Archive,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Calendar,
  Building
} from 'lucide-react';

export const JobListPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = () => {
    setJobs(StorageService.getJobs());
  };

  const handleDuplicate = (jobId: string) => {
    const dup = StorageService.duplicateJob(jobId, currentUser);
    if (dup) {
      showToast(`Duplicated vacancy as "${dup.title}" in Draft mode`, 'success');
      loadJobs();
    }
  };

  const handleToggleStatus = (jobId: string, newStatus: JobStatus) => {
    StorageService.updateJob(jobId, { status: newStatus }, currentUser);
    showToast(`Vacancy status updated to "${newStatus}"`, 'info');
    loadJobs();
  };

  const filteredJobs = jobs.filter(j => {
    const matchesSearch =
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.institute.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || j.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || j.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Recruitment Vacancies</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Manage university openings, application deadlines, and publication lifecycles.
          </p>
        </div>
        <Link
          to="/admin/jobs/create"
          className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Create New Vacancy</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {['All', 'Published', 'Draft', 'Closed', 'Archived'].map(st => (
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

          {/* Category filter */}
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1 bg-gray-50 border border-[#DCE3EA] rounded text-xs font-semibold text-[#172033]"
            >
              <option value="All">All Categories</option>
              <option value="Teaching">Teaching</option>
              <option value="Non-Teaching">Non-Teaching</option>
            </select>

            {/* Search */}
            <div className="relative w-48 sm:w-60">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search vacancies..."
                className="w-full pl-8 pr-3 py-1 bg-gray-50 border border-[#DCE3EA] rounded text-xs text-[#172033] focus:outline-none focus:ring-1 focus:ring-[#007D82]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        {filteredJobs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Briefcase className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#123A63]">No vacancies found</h3>
            <p className="text-xs text-[#5F6B7A]">Try changing your status filters or search terms.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA]">
                <tr>
                  <th className="px-6 py-3">Position Title & Ref</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">School / Department</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3 text-center">Dossiers</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EA]">
                {filteredJobs.map(job => (
                  <tr key={job.id} className="hover:bg-[#F0F5FA]/40 transition">
                    <td className="px-6 py-3.5">
                      <div className="font-bold text-[#123A63] line-clamp-1">{job.title}</div>
                      <div className="text-[10px] text-[#5F6B7A] font-mono">{job.referenceNumber}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-[11px] text-[#172033]">{job.category}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[#172033] truncate max-w-[180px]">{job.institute}</div>
                      <div className="text-[10px] text-[#5F6B7A]">{job.department}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[#5F6B7A]">
                      {job.deadline}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-[#123A63]">
                      <Link to={`/admin/applications?jobId=${job.id}`} className="hover:text-[#007D82] hover:underline">
                        {job.applicationsCount}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={job.status} size="sm" />
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <Link
                        to={`/jobs/${job.id}`}
                        target="_blank"
                        className="p-1.5 text-gray-500 hover:text-[#123A63] hover:bg-gray-100 rounded inline-block"
                        title="Public Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to={`/admin/jobs/${job.id}/edit`}
                        className="p-1.5 text-gray-500 hover:text-[#123A63] hover:bg-gray-100 rounded inline-block"
                        title="Edit Vacancy"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDuplicate(job.id)}
                        className="p-1.5 text-gray-500 hover:text-[#007D82] hover:bg-gray-100 rounded inline-block"
                        title="Duplicate Vacancy"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {job.status === 'Published' && (
                        <button
                          onClick={() => handleToggleStatus(job.id, 'Closed')}
                          className="p-1.5 text-orange-600 hover:bg-orange-50 rounded inline-block"
                          title="Close Vacancy"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {job.status === 'Draft' && (
                        <button
                          onClick={() => handleToggleStatus(job.id, 'Published')}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded inline-block"
                          title="Publish Vacancy"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
