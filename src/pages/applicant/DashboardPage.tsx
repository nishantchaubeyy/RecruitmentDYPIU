import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/storageService';
import { Application } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  Users,
  Building,
  Calendar,
  ArrowRight,
  PlusCircle,
  Briefcase,
  AlertCircle,
  FolderLock,
  User,
  Sparkles
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    // Fetch applications belonging to this applicant or all if demo
    const allApps = StorageService.getApplications();
    const userApps = allApps.filter(
      a => a.applicantId === currentUser.id || a.applicantEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
    // If empty for current user, show all apps for easy demonstration
    setApplications(userApps.length > 0 ? userApps : allApps.slice(0, 3));
  }, [currentUser]);

  const submittedCount = applications.filter(a => a.status === 'Submitted').length;
  const underReviewCount = applications.filter(a => a.status === 'Under Review').length;
  const shortlistedCount = applications.filter(a => a.status === 'Shortlisted').length;
  const interviewCount = applications.filter(a => a.status === 'Interview Scheduled' || a.status === 'Interview Completed').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#123A63] to-[#007D82] text-white rounded-xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C2EFF1] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Applicant Dashboard</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-xs text-blue-100 max-w-xl">
            Track your candidate submissions, view interview schedules, and manage your academic/professional credentials.
          </p>
        </div>

        <Link
          to="/careers"
          className="btn-secondary text-xs py-2 px-3.5 shadow-sm whitespace-nowrap self-start sm:self-auto bg-white text-[#123A63] font-bold hover:bg-gray-50"
        >
          <Briefcase className="w-3.5 h-3.5 mr-1.5 text-[#007D82]" />
          Explore Open Jobs
        </Link>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Submitted</span>
            <FileCheck2 className="w-4 h-4 text-[#123A63]" />
          </div>
          <div className="text-2xl font-extrabold text-[#123A63]">{submittedCount}</div>
          <div className="text-[10px] text-[#5F6B7A]">Applications received</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Under Review</span>
            <Clock className="w-4 h-4 text-[#007D82]" />
          </div>
          <div className="text-2xl font-extrabold text-[#007D82]">{underReviewCount}</div>
          <div className="text-[10px] text-[#5F6B7A]">Under faculty scrutiny</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Shortlisted</span>
            <CheckCircle2 className="w-4 h-4 text-[#279B63]" />
          </div>
          <div className="text-2xl font-extrabold text-[#279B63]">{shortlistedCount}</div>
          <div className="text-[10px] text-[#5F6B7A]">Advanced to next round</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#5F6B7A]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Interviews</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-600">{interviewCount}</div>
          <div className="text-[10px] text-[#5F6B7A]">Board evaluations</div>
        </div>
      </div>

      {/* Applications Table Card */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE3EA] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#123A63]">My Applications</h3>
            <p className="text-[11px] text-[#5F6B7A]">Overview of your recruitment submissions and live progress</p>
          </div>
          <Link
            to="/applicant/applications"
            className="text-xs font-semibold text-[#007D82] hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <FileCheck2 className="w-8 h-8 text-gray-300 mx-auto" />
            <div className="text-xs font-bold text-[#123A63]">No active applications submitted yet</div>
            <p className="text-[11px] text-[#5F6B7A] max-w-xs mx-auto">
              Find positions matching your qualifications and submit your candidacy.
            </p>
            <Link to="/careers" className="btn-primary text-xs py-2 px-4 inline-block mt-2">
              Browse Open Positions
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9FC] text-[#5F6B7A] border-b border-[#DCE3EA] uppercase tracking-wider text-[10px] font-bold">
                <tr>
                  <th className="px-6 py-3">Position & Institute</th>
                  <th className="px-4 py-3">Application Ref</th>
                  <th className="px-4 py-3">Applied Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EA]">
                {applications.map(app => (
                  <tr key={app.id} className="hover:bg-[#F0F5FA]/50 transition">
                    <td className="px-6 py-3.5">
                      <div className="font-bold text-[#123A63]">{app.jobTitle}</div>
                      <div className="text-[11px] text-[#5F6B7A]">
                        {app.institute} • {app.department}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[#5F6B7A] font-semibold">
                      {app.referenceNumber}
                    </td>
                    <td className="px-4 py-3.5 text-[#5F6B7A]">
                      {app.appliedAt}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-2">
                      <Link
                        to={`/applicant/applications/${app.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#007D82] hover:text-[#00656A] hover:underline"
                      >
                        <span>Track</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Profile & Document Completion Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Profile Completion Box */}
        <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#123A63]/10 text-[#123A63] flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#123A63]">Candidate Profile</h4>
                <p className="text-[10px] text-[#5F6B7A]">90% Completed</p>
              </div>
            </div>
            <Link to="/applicant/profile" className="text-xs font-semibold text-[#007D82] hover:underline">
              Edit
            </Link>
          </div>

          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-[#279B63] h-2 rounded-full w-[90%]"></div>
          </div>
          <p className="text-[11px] text-[#5F6B7A]">
            Keep your academic publications and experience history up to date for fast multi-step applying.
          </p>
        </div>

        {/* Document Center Box */}
        <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#007D82]/10 text-[#007D82] flex items-center justify-center">
                <FolderLock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#123A63]">Document Center</h4>
                <p className="text-[10px] text-[#5F6B7A]">Verified Vault</p>
              </div>
            </div>
            <Link to="/applicant/documents" className="text-xs font-semibold text-[#007D82] hover:underline">
              Manage
            </Link>
          </div>

          <p className="text-[11px] text-[#5F6B7A]">
            Store your Curriculum Vitae, doctoral transcripts, and experience certificates securely for one-click attachment.
          </p>
          <Link
            to="/applicant/documents"
            className="btn-secondary w-full text-xs py-1.5 text-center flex items-center justify-center gap-1.5"
          >
            <span>Open Document Center</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};
