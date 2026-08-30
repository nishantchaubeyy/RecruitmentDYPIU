import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Job } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { isJobClosed, isClosingSoon as computeClosingSoon } from '../../utils/jobStatus';
import {
  Building2,
  MapPin,
  Calendar,
  Clock,
  GraduationCap,
  Briefcase,
  Users,
  CheckCircle2,
  FileText,
  DollarSign,
  Share2,
  Printer,
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  AlertTriangle,
  Info
} from 'lucide-react';

export const JobDetailsPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [job, setJob] = useState<Job | null>(null);

  useEffect(() => {
    if (jobId) {
      const found = StorageService.getJobById(jobId);
      if (found) {
        setJob(found);
      }
    }
  }, [jobId]);

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-[#123A63]">Job Opportunity Not Found</h2>
        <p className="text-sm text-[#5F6B7A]">The vacancy reference you requested may have been archived or does not exist.</p>
        <Link to="/careers" className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Browse Active Vacancies</span>
        </Link>
      </div>
    );
  }

  const isTeaching = job.category === 'Teaching';
  // Closed if explicitly closed/archived OR the deadline has passed.
  const isClosed = isJobClosed(job);
  const closingSoon = computeClosingSoon(job);
  const applyUrl = `/apply/${job.id}/${isTeaching ? 'teaching' : 'non-teaching'}`;

  const deadlineDate = new Date(job.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const formattedPosted = new Date(job.postedDate).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Opportunity link copied to clipboard', 'info');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#5F6B7A]">
        <Link to="/" className="hover:text-[#123A63]">Home</Link>
        <span>/</span>
        <Link to="/careers" className="hover:text-[#123A63]">Careers</Link>
        <span>/</span>
        <span className="text-[#123A63] font-semibold truncate max-w-xs">{job.title}</span>
      </nav>

      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md ${
                isTeaching
                  ? 'bg-teal-50 text-[#007D82] border border-teal-200'
                  : 'bg-emerald-50 text-[#279B63] border border-emerald-200'
              }`}
            >
              {isTeaching ? <GraduationCap className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
              {job.category} Position
            </span>
            <span className="text-xs text-[#5F6B7A] font-mono bg-gray-100 px-2 py-1 rounded">
              Ref: {job.referenceNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {closingSoon && <StatusBadge status="Closing Soon" />}
            {isClosed ? <StatusBadge status="Closed" /> : <StatusBadge status="Published" />}
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123A63] leading-tight">
          {job.title}
        </h1>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs sm:text-sm text-[#5F6B7A] pt-1">
          <div className="flex items-center gap-1.5 font-medium text-[#172033]">
            <Building2 className="w-4 h-4 text-[#007D82]" />
            <span>{job.institute}</span>
          </div>
          <span className="text-gray-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span>{job.location}</span>
          </div>
          <span className="text-gray-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>Posted: {formattedPosted}</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: 11 Structured Sections */}
        <div className="lg:col-span-2 space-y-8">
          {/* 1. About the Role */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-3">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <Info className="w-4 h-4 text-[#007D82]" />
              1. About the Role & Institutional Context
            </h2>
            <p className="text-xs sm:text-sm text-[#172033] leading-relaxed">
              {job.overview}
            </p>
          </section>

          {/* 2. Key Responsibilities */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-3">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#007D82]" />
              2. Key Duties & Responsibilities
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#172033]">
              {job.responsibilities.map((resp, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#007D82] mt-2 flex-shrink-0" />
                  <span className="leading-relaxed">{resp}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Eligibility & Qualifications */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <GraduationCap className="w-4 h-4 text-[#007D82]" />
              3. Minimum Educational Qualifications & Eligibility
            </h2>
            
            <div className="bg-[#F7F9FC] p-4 rounded-lg border border-[#DCE3EA] space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5F6B7A]">
                Required Degree / Credential
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#123A63]">
                {job.minQualification}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5F6B7A]">
                Detailed Criteria
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#172033]">
                {job.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#279B63] mt-2 flex-shrink-0" />
                    <span className="leading-relaxed">{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. Experience & Skills */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <Clock className="w-4 h-4 text-[#007D82]" />
              4. Experience & Key Competencies
            </h2>

            <div className="text-xs sm:text-sm text-[#172033]">
              <span className="font-semibold text-[#123A63]">Experience Requirement: </span>
              {job.minExperience === 0
                ? 'Fresh PhDs / Graduates welcome to apply'
                : `Minimum ${job.minExperience} years of relevant teaching, research, or industry experience.`}
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#5F6B7A] mb-2">
                Preferred Competencies
              </div>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-md bg-[#F0F5FA] border border-[#B4CCE4] text-xs font-medium text-[#123A63]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Salary Band & Pay Scale */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-3">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <DollarSign className="w-4 h-4 text-[#007D82]" />
              5. Remuneration & Benefits
            </h2>
            <div className="bg-[#EDFAF2] p-4 rounded-lg border border-[#279B63]/30">
              <div className="text-xs font-bold uppercase tracking-wider text-[#196741]">
                Pay Scale / Compensation Package
              </div>
              <div className="text-sm font-bold text-[#196741] mt-0.5">
                {job.salaryBand}
              </div>
              <p className="text-xs text-[#208152] mt-1.5 leading-relaxed">
                Includes allowances as per university rules, provident fund, medical insurance coverage, and annual seed research grant opportunities.
              </p>
            </div>
          </section>

          {/* 6. Required Documents */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-3">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <FileText className="w-4 h-4 text-[#007D82]" />
              6. Mandatory Documents for Application
            </h2>
            <p className="text-xs text-[#5F6B7A]">
              Please prepare the following documents in PDF format (max 5 MB per file) before starting your application:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {job.requiredDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2.5 rounded bg-gray-50 border border-[#DCE3EA] text-xs font-medium text-[#172033]"
                >
                  <FileText className="w-3.5 h-3.5 text-[#007D82] flex-shrink-0" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 7. Other Conditions & General Instructions */}
          <section className="bg-white rounded-xl border border-[#DCE3EA] p-6 space-y-3 text-xs text-[#5F6B7A] leading-relaxed">
            <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <ShieldCheck className="w-4 h-4 text-[#007D82]" />
              7. General Instructions & University Terms
            </h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>Only online applications submitted through this official DYPIU Recruitment Portal will be considered. Submissions via email or postal courier are not accepted.</li>
              <li>Candidates currently employed in government, autonomous bodies, or universities must submit a No Objection Certificate (NOC) at the time of interview.</li>
              <li>The University reserves the right to increase or decrease the number of vacancies or not fill any vacancy at its discretion.</li>
              <li>Shortlisted candidates will be notified via email and applicant portal for the technical presentation and interview rounds.</li>
            </ul>
          </section>
        </div>

        {/* Right Sticky Application Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-6 sticky top-28 space-y-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#5F6B7A] mb-1">
                Application Deadline
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#E8892E]" />
                <span className="text-lg font-bold text-[#123A63]">{formattedDeadline}</span>
              </div>
              {closingSoon && (
                <div className="mt-2 text-xs font-semibold text-[#E8892E] bg-orange-50 border border-orange-200 p-2 rounded flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>Closing Soon — Submit your application promptly!</span>
                </div>
              )}
            </div>

            {/* Overview Quick Stats */}
            <div className="space-y-3 py-3 border-y border-[#DCE3EA] text-xs">
              <div className="flex justify-between">
                <span className="text-[#5F6B7A]">Job Category:</span>
                <span className="font-semibold text-[#172033]">{job.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5F6B7A]">Employment Type:</span>
                <span className="font-semibold text-[#172033]">{job.employmentType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5F6B7A]">Total Openings:</span>
                <span className="font-semibold text-[#172033]">{job.positions} Position(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5F6B7A]">Location:</span>
                <span className="font-semibold text-[#172033]">Akurdi, Pune</span>
              </div>
            </div>

            {/* Action CTA */}
            {isClosed ? (
              <div className="space-y-3">
                <button
                  disabled
                  className="w-full py-3 px-4 bg-gray-100 border border-gray-300 text-gray-400 font-bold rounded-md text-xs cursor-not-allowed uppercase tracking-wider"
                >
                  Applications Closed
                </button>
                <p className="text-[11px] text-[#5F6B7A] text-center">
                  The deadline for this vacancy has expired. Browse active vacancies for open opportunities.
                </p>
                <Link to="/careers" className="btn-secondary w-full text-xs py-2 text-center">
                  View Current Openings
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <Link
                  to={applyUrl}
                  className={`w-full py-3 px-4 text-center font-bold rounded-md text-sm text-white shadow-md flex items-center justify-center gap-2 transition ${
                    isTeaching
                      ? 'bg-[#007D82] hover:bg-[#00656A] active:bg-[#004F53]'
                      : 'bg-[#279B63] hover:bg-[#208152] active:bg-[#196741]'
                  }`}
                >
                  <span>Apply for this Position</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <p className="text-[11px] text-[#5F6B7A] text-center">
                  Takes ~10 minutes. Draft applications auto-save.
                </p>
              </div>
            )}

            {/* Utility Actions */}
            <div className="pt-2 flex items-center justify-center gap-4 text-xs font-semibold text-[#5F6B7A] border-t border-[#DCE3EA]">
              <button
                onClick={handleShare}
                className="hover:text-[#123A63] flex items-center gap-1.5 transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Job</span>
              </button>
              <span>•</span>
              <button
                onClick={handlePrint}
                className="hover:text-[#123A63] flex items-center gap-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Specs</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Fixed Action Bar */}
      {!isClosed && (
        <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t border-[#DCE3EA] shadow-elevated z-30 lg:hidden flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-[#123A63] truncate max-w-[200px]">{job.title}</div>
            <div className="text-[10px] text-[#E8892E] font-semibold">Deadline: {formattedDeadline}</div>
          </div>
          <Link
            to={applyUrl}
            className={`btn-teal text-xs py-2 px-4 whitespace-nowrap shadow-sm`}
          >
            Apply Now
          </Link>
        </div>
      )}
    </div>
  );
};
