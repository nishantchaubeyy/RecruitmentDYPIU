import React, { useState } from 'react';
import { StorageService } from '../../services/storageService';
import { Application, ApplicationStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  FileCheck2,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building,
  Calendar,
  User,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const TrackApplicationPage: React.FC = () => {
  const [referenceNumber, setReferenceNumber] = useState('');
  const [email, setEmail] = useState('');
  const [application, setApplication] = useState<Application | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setHasSearched(true);

    if (!referenceNumber.trim() || !email.trim()) {
      setErrorMessage('Please enter both your Application Reference Number and registered Email.');
      setApplication(null);
      return;
    }

    const app = StorageService.getApplicationByRef(referenceNumber.trim());
    if (app && app.applicantEmail.toLowerCase() === email.trim().toLowerCase()) {
      setApplication(app);
    } else {
      setApplication(null);
      setErrorMessage('No application found matching the given reference number and email address.');
    }
  };

  // Visual recruitment timeline steps
  const steps: { key: ApplicationStatus; label: string; desc: string }[] = [
    { key: 'Submitted', label: 'Application Submitted', desc: 'Received and registered in university recruitment repository.' },
    { key: 'Under Review', label: 'Under Review', desc: 'Screening by HR & School Scrutiny Committee.' },
    { key: 'Shortlisted', label: 'Shortlisted', desc: 'Candidate approved for technical evaluation & presentation.' },
    { key: 'Interview Scheduled', label: 'Interview Scheduled', desc: 'Selection board date, venue/link confirmed.' },
    { key: 'Interview Completed', label: 'Interview Completed', desc: 'Selection committee assessment concluded.' },
    { key: 'Selected', label: 'Final Decision', desc: 'Final appointment resolution / outcome issued.' }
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123A63]/10 text-xs font-semibold text-[#123A63]">
          <FileCheck2 className="w-4 h-4 text-[#007D82]" />
          <span>Real-time Candidate Tracking</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123A63]">
          Track Your Application
        </h1>
        <p className="text-xs sm:text-sm text-[#5F6B7A]">
          Check the real-time status of your Teaching or Non-Teaching application using your application reference number.
        </p>
      </div>

      {/* Lookup Card */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-6 sm:p-8">
        <form onSubmit={handleTrack} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Application Reference Number</label>
              <input
                type="text"
                value={referenceNumber}
                onChange={e => setReferenceNumber(e.target.value)}
                placeholder="e.g. APP-2026-000124"
                className="form-input text-xs font-mono uppercase"
                required
              />
              <span className="text-[10px] text-[#5F6B7A] mt-1 block">
                Found on your submission acknowledgment & email
              </span>
            </div>

            <div>
              <label className="form-label">Registered Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="candidate@example.com"
                className="form-input text-xs"
                required
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-[#5F6B7A] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#279B63]" />
              <span>Secure encrypted status query</span>
            </div>
            <button
              type="submit"
              className="btn-primary w-full sm:w-auto text-xs py-2.5 px-6 font-bold flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Check Application Status</span>
            </button>
          </div>
        </form>

        {/* Quick Demo Fill */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between text-[11px] text-[#5F6B7A] gap-2">
          <span>Try quick sample reference:</span>
          <button
            type="button"
            onClick={() => {
              setReferenceNumber('APP-2026-000124');
              setEmail('rajesh.sharma@example.com');
            }}
            className="font-mono text-[#007D82] font-semibold hover:underline bg-teal-50 px-2 py-0.5 rounded"
          >
            APP-2026-000124 (rajesh.sharma@example.com)
          </button>
        </div>
      </div>

      {/* Error / Not Found message */}
      {hasSearched && errorMessage && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Application Not Found</div>
            <div>{errorMessage}</div>
          </div>
        </div>
      )}

      {/* Result Display */}
      {application && (
        <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-6 sm:p-8 space-y-8 animate-fadeIn">
          {/* Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#DCE3EA]">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm sm:text-base text-[#123A63]">
                  {application.referenceNumber}
                </span>
                <StatusBadge status={application.status} size="md" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#123A63] leading-snug">
                {application.jobTitle}
              </h2>
              <div className="text-xs text-[#5F6B7A] flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-[#007D82]" />
                <span>{application.institute} • {application.department}</span>
              </div>
            </div>

            <div className="text-xs text-right sm:text-right space-y-1">
              <div className="text-[#5F6B7A]">Applied Date:</div>
              <div className="font-semibold text-[#172033]">{application.appliedAt}</div>
              <Link
                to={`/applicant/applications/${application.id}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#007D82] hover:underline pt-1"
              >
                <span>Full Candidate View</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Visual Step-by-Step Recruitment Journey */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63]">
              Recruitment Process Timeline
            </h3>

            <div className="relative pl-6 sm:pl-8 border-l-2 border-[#DCE3EA] space-y-8 ml-2 sm:ml-4">
              {steps.map((step, idx) => {
                const statusType = getStepStatus(step.key, application.status);
                const isCompleted = statusType === 'completed';
                const isCurrent = statusType === 'current' || application.status === step.key;

                return (
                  <div key={step.key} className="relative">
                    {/* Circle Node */}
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

                    {/* Step Content */}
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
                            Current Stage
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

          {/* Status Updates & Notes History */}
          <div className="space-y-3 pt-4 border-t border-[#DCE3EA]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63]">
              Official Communication & Status Log
            </h3>
            <div className="space-y-2">
              {application.statusHistory
                .filter(h => h.isCandidateVisible)
                .map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-lg bg-[#F7F9FC] border border-[#DCE3EA] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[#5F6B7A]">
                      <span className="font-semibold text-[#123A63]">Status: {item.toStatus}</span>
                      <span>{item.updatedAt}</span>
                    </div>
                    {item.note && (
                      <p className="text-[#172033] leading-relaxed italic bg-white p-2 rounded border border-gray-100">
                        "{item.note}"
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
