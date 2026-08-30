import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Job, Application, AuditLog, Interview } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { isClosingSoon } from '../../utils/jobStatus';
import {
  Briefcase,
  FileCheck2,
  Clock,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  PlusCircle,
  BarChart3,
  Building,
  ArrowRight,
  TrendingUp,
  History,
  ShieldCheck,
  Eye,
  FileText
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    setJobs(StorageService.getJobs());
    setApplications(StorageService.getApplications());
    setAuditLogs(StorageService.getAuditLogs().slice(0, 5));
    setInterviews(StorageService.getInterviews());
  }, []);

  const activeJobs = jobs.filter(j => j.status === 'Published').length;
  const totalApplications = applications.length;
  const underReviewCount = applications.filter(a => a.status === 'Under Review').length;
  const shortlistedCount = applications.filter(a => a.status === 'Shortlisted').length;
  const closingSoonJobs = jobs.filter(j => j.status === 'Published' && isClosingSoon(j)).length;
  const upcomingInterviews = interviews.filter(i => i.status === 'Scheduled').length;

  // Institute Breakdown
  const instituteStats: { [key: string]: number } = {};
  applications.forEach(app => {
    instituteStats[app.institute] = (instituteStats[app.institute] || 0) + 1;
  });

  // Status Breakdown
  const statusStats = {
    Submitted: applications.filter(a => a.status === 'Submitted').length,
    'Under Review': applications.filter(a => a.status === 'Under Review').length,
    Shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    'Interview Stage': applications.filter(a => a.status === 'Interview Scheduled' || a.status === 'Interview Completed').length,
    Selected: applications.filter(a => a.status === 'Selected').length,
    Rejected: applications.filter(a => a.status === 'Rejected' || a.status === 'Not Selected').length
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Quick Action Buttons */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#007D82]">
            Recruitment Command Centre
          </div>
          <h1 className="text-2xl font-extrabold text-[#123A63]">
            Recruitment Operations Overview
          </h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Monitor active university postings, candidate screening funnels, and selection committee workflows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/jobs/create"
            className="btn-primary text-xs py-2 px-3.5 shadow-xs flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create Vacancy</span>
          </Link>

          <Link
            to="/admin/reports"
            className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#007D82]" />
            <span>Generate Report</span>
          </Link>
        </div>
      </div>

      {/* Top 6 KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[10px] font-bold uppercase">Active Jobs</span>
            <Briefcase className="w-3.5 h-3.5 text-[#123A63]" />
          </div>
          <div className="text-2xl font-black text-[#123A63]">{activeJobs}</div>
          <div className="text-[10px] text-[#5F6B7A]">Published vacancies</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[10px] font-bold uppercase">Total Dossiers</span>
            <FileCheck2 className="w-3.5 h-3.5 text-[#007D82]" />
          </div>
          <div className="text-2xl font-black text-[#007D82]">{totalApplications}</div>
          <div className="text-[10px] text-[#5F6B7A]">Applications received</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[10px] font-bold uppercase">Under Review</span>
            <Clock className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600">{underReviewCount}</div>
          <div className="text-[10px] text-[#5F6B7A]">Committee screening</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[10px] font-bold uppercase">Shortlisted</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#279B63]" />
          </div>
          <div className="text-2xl font-black text-[#279B63]">{shortlistedCount}</div>
          <div className="text-[10px] text-[#5F6B7A]">Ready for interview</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[10px] font-bold uppercase">Interviews</span>
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-600">{upcomingInterviews}</div>
          <div className="text-[10px] text-[#5F6B7A]">Scheduled this cycle</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[10px] font-bold uppercase">Closing Soon</span>
            <AlertTriangle className="w-3.5 h-3.5 text-[#E8892E]" />
          </div>
          <div className="text-2xl font-black text-[#E8892E]">{closingSoonJobs}</div>
          <div className="text-[10px] text-[#5F6B7A]">Deadline &lt; 7 days</div>
        </div>
      </div>

      {/* Two-Column Analytics & Live Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Funnel & Applications Table */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applications by Status Breakdown */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63]">
                Recruitment Funnel by Status
              </h3>
              <span className="text-[11px] text-[#5F6B7A]">{totalApplications} Total Candidates</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(statusStats).map(([status, count]) => {
                const percentage = totalApplications > 0 ? Math.round((count / totalApplications) * 100) : 0;
                return (
                  <div key={status} className="p-3 rounded-lg bg-gray-50 border border-[#DCE3EA] space-y-1">
                    <div className="flex justify-between text-xs text-[#5F6B7A]">
                      <span className="font-semibold">{status}</span>
                      <span className="font-bold text-[#123A63]">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#007D82] h-full"
                        style={{ width: `${Math.max(percentage, 8)}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-right text-[#5F6B7A]">{percentage}% share</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Applications Feed */}
          <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DCE3EA] flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63]">
                Recent Candidate Submissions
              </h3>
              <Link
                to="/admin/applications"
                className="text-xs font-semibold text-[#007D82] hover:underline flex items-center gap-1"
              >
                <span>View All ({applications.length})</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA]">
                  <tr>
                    <th className="px-6 py-3">Candidate</th>
                    <th className="px-4 py-3">Position & Institute</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3EA]">
                  {applications.slice(0, 5).map(app => (
                    <tr key={app.id} className="hover:bg-[#F0F5FA]/50 transition">
                      <td className="px-6 py-3">
                        <div className="font-bold text-[#123A63]">{app.applicantName}</div>
                        <div className="text-[10px] text-[#5F6B7A] font-mono">{app.referenceNumber}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#172033] line-clamp-1">{app.jobTitle}</div>
                        <div className="text-[10px] text-[#5F6B7A]">{app.institute}</div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} size="sm" />
                      </td>
                      <td className="px-6 py-3 text-right">
                        <Link
                          to={`/admin/applications/${app.id}`}
                          className="btn-secondary text-[11px] py-1 px-2.5 inline-flex items-center gap-1 font-semibold"
                        >
                          <Eye className="w-3 h-3 text-[#007D82]" />
                          <span>Review</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Institute Breakdown & Live Audit Activity */}
        <div className="space-y-6">
          {/* Applications by Institute */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-1.5">
              <Building className="w-4 h-4 text-[#007D82]" />
              Applications by School / Institute
            </h3>

            <div className="space-y-3">
              {Object.entries(instituteStats).map(([inst, count]) => (
                <div key={inst} className="text-xs space-y-1">
                  <div className="flex justify-between text-[#172033]">
                    <span className="font-medium truncate max-w-[200px]">{inst}</span>
                    <span className="font-bold text-[#123A63]">{count}</span>
                  </div>
                  <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#123A63] h-full"
                      style={{ width: `${totalApplications > 0 ? (count / totalApplications) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Audit Activity Stream */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-3">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#007D82]" />
                Recent System Audit Trail
              </h3>
              <Link to="/admin/audit-logs" className="text-[11px] text-[#007D82] font-semibold hover:underline">
                All Logs
              </Link>
            </div>

            <div className="space-y-2.5 text-xs">
              {auditLogs.map(log => (
                <div key={log.id} className="p-2.5 rounded bg-gray-50 border border-gray-200/80 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] text-[#5F6B7A]">
                    <span className="font-bold text-[#123A63]">{log.action}</span>
                    <span>{log.timestamp.split(' ')[1]}</span>
                  </div>
                  <div className="text-[11px] text-[#172033] line-clamp-1">{log.details}</div>
                  <div className="text-[10px] text-[#5F6B7A]">By: {log.userName} ({log.userRole})</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
