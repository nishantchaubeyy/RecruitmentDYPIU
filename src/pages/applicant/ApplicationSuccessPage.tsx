import React, { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Application } from '../../types';
import {
  CheckCircle2,
  FileCheck2,
  Calendar,
  Building,
  ArrowRight,
  Printer,
  ShieldCheck,
  Briefcase
} from 'lucide-react';

export const ApplicationSuccessPage: React.FC = () => {
  const location = useLocation();
  const state = location.state as {
    application?: Application;
    jobTitle?: string;
    institute?: string;
  };

  const app = state?.application;

  useEffect(() => {
    if (!app) return;
    // Fire festive celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }
  }, [app]);

  // Reached without a real submission (e.g. direct navigation / refresh).
  if (!app) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#123A63]">No Recent Submission Found</h1>
        <p className="text-xs text-[#5F6B7A] max-w-md mx-auto">
          This acknowledgment page is shown right after you submit an application. To review your
          existing applications, open your dashboard.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link to="/applicant/applications" className="btn-primary text-xs py-2.5 px-5 font-bold inline-block">
            My Applications
          </Link>
          <Link to="/careers" className="btn-secondary text-xs py-2.5 px-5 inline-block">
            Browse Vacancies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8">
      {/* Success Badge */}
      <div className="space-y-3">
        <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-[#279B63] text-[#279B63] flex items-center justify-center mx-auto shadow-md animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#007D82]">
          Submission Acknowledgment
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123A63]">
          Application Submitted Successfully
        </h1>
        <p className="text-xs sm:text-sm text-[#5F6B7A] max-w-lg mx-auto leading-relaxed">
          Your application dossier and supporting documents have been registered in the DYPIU recruitment repository and transmitted to the Scrutiny Committee.
        </p>
      </div>

      {/* Reference Voucher Card */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-6 sm:p-8 space-y-6 text-left">
        <div className="p-4 rounded-lg bg-[#F0F5FA] border border-[#B4CCE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F6B7A]">
              Application Reference Number
            </div>
            <div className="font-mono text-xl sm:text-2xl font-black text-[#123A63] tracking-tight">
              {app.referenceNumber}
            </div>
          </div>
          <span className="text-xs font-bold text-[#279B63] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 self-start sm:self-auto">
            Status: Submitted
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-[#5F6B7A] block">Position Title</span>
            <span className="font-bold text-sm text-[#123A63] block">{app.jobTitle}</span>
          </div>

          <div className="space-y-1">
            <span className="text-[#5F6B7A] block">School / Institute</span>
            <span className="font-semibold text-[#172033] block">{app.institute}</span>
          </div>

          <div className="space-y-1">
            <span className="text-[#5F6B7A] block">Submission Timestamp</span>
            <span className="font-semibold text-[#172033] block">{app.appliedAt}</span>
          </div>

          <div className="space-y-1">
            <span className="text-[#5F6B7A] block">Confirmation Sent To</span>
            <span className="font-semibold text-[#172033] block">{app.applicantEmail || 'Registered Email'}</span>
          </div>
        </div>

        <div className="p-3.5 bg-gray-50 rounded-lg text-xs text-[#5F6B7A] flex items-center gap-2 border border-gray-200">
          <ShieldCheck className="w-4 h-4 text-[#279B63] flex-shrink-0" />
          <span>A copy of your submission acknowledgment has been dispatched to your email address.</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link
          to={`/applicant/applications/${app.id}`}
          className="btn-primary w-full sm:w-auto text-xs py-3 px-6 font-bold flex items-center justify-center gap-2 shadow-sm"
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Track Application Journey</span>
        </Link>

        <Link
          to="/careers"
          className="btn-secondary w-full sm:w-auto text-xs py-3 px-6 font-semibold flex items-center justify-center gap-2"
        >
          <Briefcase className="w-4 h-4 text-[#007D82]" />
          <span>Back to Opportunities</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="btn-secondary w-full sm:w-auto text-xs py-3 px-4 flex items-center justify-center gap-1.5 text-[#5F6B7A]"
        >
          <Printer className="w-4 h-4" />
          <span>Print Receipt</span>
        </button>
      </div>
    </div>
  );
};
