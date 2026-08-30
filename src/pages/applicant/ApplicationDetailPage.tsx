import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { Application, ApplicationStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  FileCheck2,
  Building,
  Calendar,
  User,
  GraduationCap,
  Briefcase,
  BookOpen,
  FileText,
  Clock,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Download,
  Eye,
  Info
} from 'lucide-react';

export const ApplicationDetailPage: React.FC = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { currentUser } = useAuth();
  const [application, setApplication] = useState<Application | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (applicationId) {
      const found = StorageService.getApplicationById(applicationId);
      if (!found) {
        setApplication(null);
        setDenied(false);
        return;
      }
      // Ownership check: an applicant may only view their own application.
      const owns =
        found.applicantId === currentUser.id ||
        (!!currentUser.email && found.applicantEmail.toLowerCase() === currentUser.email.toLowerCase());
      if (owns) {
        setApplication(found);
        setDenied(false);
      } else {
        setApplication(null);
        setDenied(true);
      }
    }
  }, [applicationId, currentUser]);

  if (denied) {
    return (
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-12 text-center space-y-3">
        <h3 className="text-base font-bold text-[#123A63]">Access Denied</h3>
        <p className="text-xs text-[#5F6B7A]">This application does not belong to your account.</p>
        <Link to="/applicant/applications" className="btn-primary text-xs py-2 px-4 inline-block">
          Return to My Applications
        </Link>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-12 text-center space-y-3">
        <h3 className="text-base font-bold text-[#123A63]">Application Not Found</h3>
        <p className="text-xs text-[#5F6B7A]">The requested recruitment application does not exist or has been removed.</p>
        <Link to="/applicant/applications" className="btn-primary text-xs py-2 px-4 inline-block">
          Return to My Applications
        </Link>
      </div>
    );
  }

  const steps: { key: ApplicationStatus; label: string; desc: string }[] = [
    { key: 'Submitted', label: 'Application Submitted', desc: 'Application received and registered in recruitment repository.' },
    { key: 'Under Review', label: 'Under Review', desc: 'Dossier scrutiny by HR and Department Scrutiny Committee.' },
    { key: 'Shortlisted', label: 'Shortlisted', desc: 'Recommended for presentation and interview round.' },
    { key: 'Interview Scheduled', label: 'Interview Scheduled', desc: 'Board interview scheduled with selection panel.' },
    { key: 'Interview Completed', label: 'Interview Completed', desc: 'Selection committee evaluations recorded.' },
    { key: 'Selected', label: 'Final Decision', desc: 'Appointment decision released.' }
  ];

  const getStepStatus = (stepKey: ApplicationStatus, currentStatus: ApplicationStatus) => {
    if (currentStatus === 'Rejected' || currentStatus === 'Not Selected') {
      if (stepKey === 'Submitted') return 'completed';
      return 'rejected';
    }

    const statusOrder: ApplicationStatus[] = [
      'Draft',
      'Submitted',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Interview Completed',
      'Selected',
      'Waitlisted'
    ];

    const currentIndex = statusOrder.indexOf(currentStatus);
    const stepIndex = statusOrder.indexOf(stepKey);

    if (currentIndex >= stepIndex) return 'completed';
    if (currentIndex + 1 === stepIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#5F6B7A]">
        <Link to="/applicant/dashboard" className="hover:text-[#123A63]">Dashboard</Link>
        <span>/</span>
        <Link to="/applicant/applications" className="hover:text-[#123A63]">My Applications</Link>
        <span>/</span>
        <span className="text-[#123A63] font-semibold">{application.referenceNumber}</span>
      </nav>

      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-[#123A63] bg-blue-50 px-3 py-1 rounded border border-blue-200">
              {application.referenceNumber}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5F6B7A]">
              {application.jobCategory} Application
            </span>
          </div>
          <StatusBadge status={application.status} size="lg" />
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-[#123A63]">
          {application.jobTitle}
        </h1>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#5F6B7A] pt-1">
          <div className="flex items-center gap-1.5 text-[#172033] font-medium">
            <Building className="w-4 h-4 text-[#007D82]" />
            <span>{application.institute} • {application.department}</span>
          </div>
          <span className="text-gray-300">•</span>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>Submitted: {application.appliedAt}</span>
          </div>
        </div>
      </div>

      {/* Recruitment Journey Timeline */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-6">
        <div>
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider">
            Recruitment Process Status Journey
          </h2>
          <p className="text-xs text-[#5F6B7A]">Live progression of your application through university recruitment milestones.</p>
        </div>

        <div className="relative pl-6 sm:pl-8 border-l-2 border-[#DCE3EA] space-y-7 ml-2 sm:ml-4 py-2">
          {steps.map((step, idx) => {
            const statusType = getStepStatus(step.key, application.status);
            const isCompleted = statusType === 'completed';
            const isCurrent = statusType === 'current' || application.status === step.key;

            return (
              <div key={step.key} className="relative">
                {/* Step Circle */}
                <div
                  className={`absolute -left-[31px] sm:-left-[39px] top-0 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCompleted
                      ? 'bg-[#279B63] border-[#279B63] text-white shadow-xs'
                      : isCurrent
                      ? 'bg-[#123A63] border-[#007D82] text-white animate-pulse'
                      : 'bg-white border-[#DCE3EA] text-gray-300'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  ) : (
                    <span className="text-[10px] sm:text-xs font-bold">{idx + 1}</span>
                  )}
                </div>

                {/* Text Details */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs sm:text-sm font-bold ${
                        isCurrent
                          ? 'text-[#123A63]'
                          : isCompleted
                          ? 'text-[#196741]'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] bg-blue-100 text-blue-800 font-semibold px-2 py-0.5 rounded">
                        Active Stage
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5F6B7A] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Communication & Status Log */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider">
          Official Candidate Notifications & Notes
        </h2>
        <div className="space-y-2">
          {application.statusHistory
            .filter(h => h.isCandidateVisible)
            .map(item => (
              <div
                key={item.id}
                className="p-4 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between text-[#5F6B7A]">
                  <span className="font-bold text-[#123A63]">Stage: {item.toStatus}</span>
                  <span>{item.updatedAt}</span>
                </div>
                {item.note && (
                  <p className="text-[#172033] bg-white p-2.5 rounded border border-gray-100 italic leading-relaxed">
                    "{item.note}"
                  </p>
                )}
              </div>
            ))}
        </div>
      </div>

      {/* Candidate Application Dossier Details */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-6">
        <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider border-b border-gray-100 pb-3">
          Submitted Application Dossier
        </h2>

        {/* Personal Details */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[#007D82] uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            1. Personal & Contact Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-gray-50 rounded-lg text-xs">
            <div>
              <span className="text-[#5F6B7A] block">Full Name</span>
              <span className="font-semibold text-[#172033]">{application.personalDetails.firstName} {application.personalDetails.lastName}</span>
            </div>
            <div>
              <span className="text-[#5F6B7A] block">Email</span>
              <span className="font-semibold text-[#172033]">{application.personalDetails.email}</span>
            </div>
            <div>
              <span className="text-[#5F6B7A] block">Phone</span>
              <span className="font-semibold text-[#172033]">{application.personalDetails.phone}</span>
            </div>
            <div>
              <span className="text-[#5F6B7A] block">Date of Birth</span>
              <span className="font-semibold text-[#172033]">{application.personalDetails.dob}</span>
            </div>
            <div>
              <span className="text-[#5F6B7A] block">Gender</span>
              <span className="font-semibold text-[#172033]">{application.personalDetails.gender}</span>
            </div>
            <div>
              <span className="text-[#5F6B7A] block">Nationality</span>
              <span className="font-semibold text-[#172033]">{application.personalDetails.nationality}</span>
            </div>
          </div>
        </div>

        {/* Education */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[#007D82] uppercase tracking-wider flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            2. Academic Qualifications
          </h3>
          <div className="space-y-2">
            {application.education.map(edu => (
              <div key={edu.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs flex justify-between items-center">
                <div>
                  <div className="font-bold text-[#123A63]">{edu.degree}</div>
                  <div className="text-[#5F6B7A]">{edu.institution} ({edu.universityBoard})</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[#279B63]">{edu.scorePercentageOrCgpa}</div>
                  <div className="text-[10px] text-[#5F6B7A]">Year: {edu.yearOfPassing}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Uploaded Documents */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[#007D82] uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            3. Uploaded Supporting Credentials
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {application.documents.map(doc => (
              <div key={doc.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-[#007D82] flex-shrink-0" />
                  <div className="truncate">
                    <div className="font-semibold text-[#123A63] truncate">{doc.fileName}</div>
                    <div className="text-[10px] text-[#5F6B7A]">{doc.documentType} • {doc.fileSize}</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#279B63] bg-green-50 px-2 py-0.5 rounded border border-green-200">
                  Verified
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
