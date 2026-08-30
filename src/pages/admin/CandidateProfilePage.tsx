import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Application, ApplicationStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AuditBanner } from '../../components/common/AuditBanner';
import { Modal } from '../../components/common/Modal';
import {
  User,
  GraduationCap,
  Briefcase,
  BookOpen,
  FileText,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Eye,
  Download,
  Building,
  Calendar,
  Send,
  UserCheck
} from 'lucide-react';

export const CandidateProfilePage: React.FC = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [application, setApplication] = useState<Application | null>(null);
  const [selectedNextStatus, setSelectedNextStatus] = useState<ApplicationStatus | ''>('');
  const [statusNote, setStatusNote] = useState('');
  const [isCandidateVisible, setIsCandidateVisible] = useState(true);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');

  // Interview scheduling
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [intDate, setIntDate] = useState('');
  const [intStart, setIntStart] = useState('11:00 AM');
  const [intEnd, setIntEnd] = useState('12:00 PM');
  const [intMode, setIntMode] = useState<'Online' | 'On-campus' | 'Hybrid'>('On-campus');
  const [intVenue, setIntVenue] = useState('');
  const [intPanel, setIntPanel] = useState('');

  const reviewers = StorageService.getUsers().filter(
    u => u.role === 'selection_committee' || u.role === 'hr_admin' || u.role === 'super_admin'
  );

  useEffect(() => {
    loadApplication();
  }, [applicationId]);

  const loadApplication = () => {
    if (applicationId) {
      const found = StorageService.getApplicationById(applicationId);
      if (found) setApplication(found);
    }
  };

  if (!application) {
    return (
      <div className="bg-white rounded-xl border border-[#DCE3EA] p-12 text-center space-y-3">
        <h3 className="text-base font-bold text-[#123A63]">Candidate Dossier Not Found</h3>
        <p className="text-xs text-[#5F6B7A]">The requested application record could not be loaded.</p>
        <Link to="/admin/applications" className="btn-primary text-xs py-2 px-4 inline-block">
          Return to Applications List
        </Link>
      </div>
    );
  }

  const allowedStatuses = StorageService.getAllowedNextStatuses(application.status);

  const handleOpenStatusModal = (status: ApplicationStatus) => {
    setSelectedNextStatus(status);
    setStatusNote('');
    setIsCandidateVisible(status !== 'Under Review');
    setStatusModalOpen(true);
  };

  const handleConfirmStatusChange = () => {
    if (!selectedNextStatus) return;
    if (!statusNote.trim()) {
      showToast('Please enter a resolution / remark for the audit trail.', 'warning');
      return;
    }

    // Shortlisted → Interview Scheduled goes through the interview scheduler.
    if (selectedNextStatus === 'Interview Scheduled') {
      setStatusModalOpen(false);
      setInterviewModalOpen(true);
      return;
    }

    try {
      StorageService.updateApplicationStatus(
        application.id,
        selectedNextStatus,
        statusNote,
        currentUser,
        isCandidateVisible
      );
      showToast(`Application status updated to "${selectedNextStatus}"`, 'success');
      setStatusModalOpen(false);
      loadApplication();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const handleScheduleInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!application) return;
    if (!intDate || !intVenue.trim()) {
      showToast('Please provide the interview date and venue / meeting link.', 'warning');
      return;
    }
    try {
      StorageService.scheduleInterview(
        {
          applicationId: application.id,
          applicationReferenceNumber: application.referenceNumber,
          candidateName: application.applicantName,
          candidateEmail: application.applicantEmail,
          jobId: application.jobId,
          jobTitle: application.jobTitle,
          institute: application.institute,
          scheduledDate: intDate,
          startTime: intStart,
          endTime: intEnd,
          mode: intMode,
          meetingLinkOrVenue: intVenue,
          panelMembers: intPanel.split(',').map(p => p.trim()).filter(Boolean)
        },
        currentUser
      );
      showToast('Interview scheduled and candidate notified.', 'success');
      setInterviewModalOpen(false);
      loadApplication();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not schedule interview.', 'error');
    }
  };

  const handleAssignReviewer = (reviewerId: string) => {
    if (!application || !reviewerId) return;
    const reviewer = reviewers.find(r => r.id === reviewerId);
    if (!reviewer) return;
    StorageService.assignReviewer(application.id, reviewer.id, reviewer.name, currentUser);
    showToast(`Assigned ${reviewer.name} as reviewer.`, 'success');
    loadApplication();
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    StorageService.addHRComment(application.id, newCommentText, currentUser);
    setNewCommentText('');
    showToast('Internal evaluation comment saved', 'info');
    loadApplication();
  };

  const handleViewDocument = (docName: string) => {
    StorageService.logAction({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'DOCUMENT_VIEW',
      resource: 'DOCUMENT',
      resourceId: docName,
      details: `HR user opened candidate document "${docName}" for application ${application.referenceNumber}`
    });
    showToast(`Viewing document: "${docName}" (Audit recorded)`, 'info');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header Breadcrumb */}
      <div className="flex items-center justify-between">
        <nav className="flex items-center gap-2 text-xs text-[#5F6B7A]">
          <Link to="/admin/applications" className="hover:text-[#123A63]">Applications</Link>
          <span>/</span>
          <span className="font-semibold text-[#123A63]">{application.referenceNumber}</span>
          <span>/</span>
          <span className="text-gray-400">{application.applicantName}</span>
        </nav>

        <Link to="/admin/applications" className="btn-secondary text-xs py-1 px-2.5">
          Back to List
        </Link>
      </div>

      <AuditBanner actionText="Viewing and downloading candidate files is recorded in the permanent institutional audit trail under DPDP Act 2023." />

      {/* Main Dossier Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Full Candidate Dossier */}
        <div className="lg:col-span-2 space-y-6">
          {/* Candidate Snapshot Card */}
          <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#123A63] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {application.referenceNumber}
                </span>
                <h1 className="text-xl font-extrabold text-[#123A63] mt-1">
                  {application.applicantName}
                </h1>
                <p className="text-xs text-[#5F6B7A]">
                  Candidate for <strong className="text-[#172033]">{application.jobTitle}</strong>
                </p>
              </div>

              <StatusBadge status={application.status} size="lg" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-gray-50 rounded-lg text-xs border border-gray-200/70">
              <div>
                <span className="text-[#5F6B7A] block">Email</span>
                <span className="font-semibold text-[#172033] select-all">{application.applicantEmail}</span>
              </div>
              <div>
                <span className="text-[#5F6B7A] block">Phone</span>
                <span className="font-semibold text-[#172033]">{application.applicantPhone}</span>
              </div>
              <div>
                <span className="text-[#5F6B7A] block">Applied Date</span>
                <span className="font-semibold text-[#172033]">{application.appliedAt}</span>
              </div>
              <div className="sm:col-span-3">
                <span className="text-[#5F6B7A] block">Address</span>
                <span className="text-[#172033]">{application.personalDetails.currentAddress}</span>
              </div>
            </div>
          </div>

          {/* Educational Qualifications */}
          <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2">
              <GraduationCap className="w-4 h-4 text-[#007D82]" />
              Academic Qualifications & Degrees
            </h2>

            <div className="space-y-3">
              {application.education.map(edu => (
                <div key={edu.id} className="p-3 bg-gray-50 rounded-lg border border-[#DCE3EA] text-xs flex justify-between items-center">
                  <div>
                    <div className="font-bold text-[#123A63]">{edu.degree}</div>
                    <div className="text-[#5F6B7A]">{edu.institution} ({edu.universityBoard})</div>
                    <div className="text-[11px] text-gray-500">Field: {edu.fieldOfStudy}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#279B63]">{edu.scorePercentageOrCgpa}</div>
                    <div className="text-[11px] text-[#5F6B7A]">Class of {edu.yearOfPassing}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Professional Experience */}
          <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2">
              <Briefcase className="w-4 h-4 text-[#007D82]" />
              Teaching & Professional Experience
            </h2>

            <div className="space-y-3">
              {application.experience.map(exp => (
                <div key={exp.id} className="p-3 bg-gray-50 rounded-lg border border-[#DCE3EA] text-xs space-y-1.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-[#123A63]">{exp.designation}</div>
                      <div className="text-[#5F6B7A]">{exp.organization}</div>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-[#123A63] font-semibold px-2 py-0.5 rounded border border-blue-200">
                      {exp.fromDate} to {exp.isCurrent ? 'Present' : exp.toDate}
                    </span>
                  </div>
                  {exp.subjectsTaught && (
                    <div className="text-[11px] text-teal-800 font-medium">
                      Subjects Taught: {exp.subjectsTaught}
                    </div>
                  )}
                  {exp.responsibilitiesSummary && (
                    <p className="text-[#5F6B7A] leading-relaxed">
                      {exp.responsibilitiesSummary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Research & Publications (If Teaching) */}
          {application.publications && application.publications.length > 0 && (
            <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2">
                <BookOpen className="w-4 h-4 text-[#007D82]" />
                Research Publications & Patents
              </h2>

              <div className="space-y-2.5">
                {application.publications.map(pub => (
                  <div key={pub.id} className="p-3 bg-gray-50 rounded-lg border border-[#DCE3EA] text-xs space-y-1">
                    <div className="font-bold text-[#123A63]">{pub.title}</div>
                    <div className="text-[#5F6B7A]">
                      {pub.journalOrConference} • ({pub.year})
                    </div>
                    {pub.indexedIn && (
                      <span className="inline-block text-[10px] bg-emerald-50 text-[#279B63] px-2 py-0.2 rounded border border-emerald-200 font-semibold">
                        {pub.indexedIn}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uploaded Documents */}
          <div className="bg-white rounded-xl border border-[#DCE3EA] p-6 shadow-card space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-2 border-b border-gray-100 pb-2">
              <FileText className="w-4 h-4 text-[#007D82]" />
              Uploaded Credentials & CV
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {application.documents.map(doc => (
                <div key={doc.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs flex items-center justify-between gap-2">
                  <div className="truncate">
                    <div className="font-bold text-[#123A63] truncate">{doc.fileName}</div>
                    <div className="text-[10px] text-[#5F6B7A]">{doc.documentType} • {doc.fileSize}</div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleViewDocument(doc.fileName)}
                      className="p-1.5 text-[#007D82] hover:bg-teal-50 rounded"
                      title="View File (Logged)"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Recruitment Workflow & Actions */}
        <div className="space-y-6">
          {/* Status Actions Box */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] border-b border-gray-100 pb-2">
              Recruitment Workflow Actions
            </h3>

            <div>
              <div className="text-[11px] text-[#5F6B7A] mb-1">Current Status:</div>
              <StatusBadge status={application.status} size="lg" />
            </div>

            {/* Allowed Next Statuses */}
            {allowedStatuses.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider">
                  Advance Status To:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {allowedStatuses.map(status => {
                    let btnColor = 'bg-[#123A63] hover:bg-[#0E2E4F]';
                    if (status === 'Shortlisted') btnColor = 'bg-[#279B63] hover:bg-[#208152]';
                    if (status === 'Rejected' || status === 'Not Selected') btnColor = 'bg-[#C94949] hover:bg-[#B33B3B]';

                    return (
                      <button
                        key={status}
                        onClick={() => handleOpenStatusModal(status)}
                        className={`w-full py-2 px-3 rounded-md text-white text-xs font-bold shadow-xs transition ${btnColor}`}
                      >
                        {status === 'Rejected' ? 'Reject / Ineligible' : `Mark as ${status}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-3 bg-gray-50 rounded text-xs text-[#5F6B7A] border border-gray-200">
                Application has reached its final workflow stage ({application.status}).
              </div>
            )}
          </div>

          {/* Reviewer Assignment Box */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <UserCheck className="w-4 h-4 text-[#007D82]" />
              Scrutiny Reviewer
            </h3>
            <div className="text-[11px] text-[#5F6B7A]">
              Currently assigned:{' '}
              <span className="font-semibold text-[#123A63]">
                {application.assignedReviewerName || 'Unassigned'}
              </span>
            </div>
            <select
              value={application.assignedReviewerId || ''}
              onChange={e => handleAssignReviewer(e.target.value)}
              className="form-input text-xs"
            >
              <option value="">Select a reviewer to assign…</option>
              {reviewers.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.role.replace('_', ' ')})
                </option>
              ))}
            </select>
          </div>

          {/* Internal HR Comments Box */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <MessageSquare className="w-4 h-4 text-[#007D82]" />
              Internal Scrutiny Remarks
            </h3>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {application.comments.length === 0 ? (
                <div className="text-xs text-[#5F6B7A] italic">No committee remarks added yet.</div>
              ) : (
                application.comments.map(com => (
                  <div key={com.id} className="p-2.5 rounded bg-gray-50 border border-gray-200 text-xs space-y-1">
                    <div className="flex justify-between text-[10px] text-[#5F6B7A]">
                      <span className="font-bold text-[#123A63]">{com.authorName} ({com.authorRole})</span>
                      <span>{com.createdAt.split(' ')[0]}</span>
                    </div>
                    <p className="text-[#172033] leading-relaxed">{com.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="pt-2 space-y-2">
              <textarea
                rows={2}
                required
                value={newCommentText}
                onChange={e => setNewCommentText(e.target.value)}
                placeholder="Add confidential review note..."
                className="form-input text-xs"
              />
              <button
                type="submit"
                className="btn-secondary w-full text-xs py-1.5 flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Save Committee Remark</span>
              </button>
            </form>
          </div>

          {/* Full Audit History of Status Changes */}
          <div className="bg-white p-5 rounded-xl border border-[#DCE3EA] shadow-card space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63] border-b border-gray-100 pb-2">
              Status Change Audit History
            </h3>
            <div className="space-y-2 text-xs">
              {application.statusHistory.map(h => (
                <div key={h.id} className="p-2 rounded bg-gray-50 border border-gray-200/70 text-[11px] space-y-0.5">
                  <div className="flex justify-between font-bold text-[#123A63]">
                    <span>{h.fromStatus} &rarr; {h.toStatus}</span>
                    <span className="text-[10px] text-[#5F6B7A] font-normal">{h.updatedAt}</span>
                  </div>
                  <div className="text-[#5F6B7A]">By: {h.updatedByName} ({h.updatedByRole})</div>
                  {h.note && <div className="text-gray-700 italic">"{h.note}"</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Status Transition */}
      <Modal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title={`Confirm Status Change: ${selectedNextStatus}`}
        subtitle={`Application Reference: ${application.referenceNumber}`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#172033] leading-relaxed">
            You are changing the recruitment stage for <strong>{application.applicantName}</strong> from <StatusBadge status={application.status} size="sm" /> to <StatusBadge status={selectedNextStatus || ''} size="sm" />.
          </p>

          <div>
            <label className="form-label">Resolution / Remarks for Audit Trail *</label>
            <textarea
              rows={3}
              required
              value={statusNote}
              onChange={e => setStatusNote(e.target.value)}
              placeholder="Provide justification or instructions..."
              className="form-input text-xs"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isCandidateVisible}
              onChange={e => setIsCandidateVisible(e.target.checked)}
              className="rounded text-[#007D82]"
            />
            <span className="text-xs font-semibold text-[#123A63]">
              Make status update visible in candidate tracking portal & dispatch notification
            </span>
          </label>

          <div className="pt-4 border-t border-[#DCE3EA] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStatusModalOpen(false)}
              className="btn-secondary text-xs py-2 px-4"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmStatusChange}
              className="btn-primary text-xs py-2 px-5 font-bold"
            >
              {selectedNextStatus === 'Interview Scheduled' ? 'Continue to Scheduling' : 'Confirm & Apply Status Transition'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Interview Scheduling Modal */}
      <Modal
        isOpen={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        title="Schedule Selection Board Interview"
        subtitle={`Candidate: ${application.applicantName} • ${application.jobTitle}`}
      >
        <form onSubmit={handleScheduleInterview} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="form-label">Date *</label>
              <input type="date" required value={intDate} onChange={e => setIntDate(e.target.value)} className="form-input text-xs" />
            </div>
            <div>
              <label className="form-label">Start Time</label>
              <input type="text" value={intStart} onChange={e => setIntStart(e.target.value)} placeholder="11:00 AM" className="form-input text-xs" />
            </div>
            <div>
              <label className="form-label">End Time</label>
              <input type="text" value={intEnd} onChange={e => setIntEnd(e.target.value)} placeholder="12:00 PM" className="form-input text-xs" />
            </div>
          </div>

          <div>
            <label className="form-label">Mode *</label>
            <select value={intMode} onChange={e => setIntMode(e.target.value as typeof intMode)} className="form-input text-xs">
              <option value="On-campus">On-campus</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <label className="form-label">Venue / Meeting Link *</label>
            <input
              type="text"
              required
              value={intVenue}
              onChange={e => setIntVenue(e.target.value)}
              placeholder="Board Room 2, Central Admin Block or https://meet.google.com/..."
              className="form-input text-xs"
            />
          </div>

          <div>
            <label className="form-label">Panel Members (comma-separated)</label>
            <input
              type="text"
              value={intPanel}
              onChange={e => setIntPanel(e.target.value)}
              placeholder="Prof. A (Chair), Dr. B, External Expert"
              className="form-input text-xs"
            />
          </div>

          <div className="pt-3 border-t border-[#DCE3EA] flex justify-end gap-2">
            <button type="button" onClick={() => setInterviewModalOpen(false)} className="btn-secondary text-xs py-2 px-4">
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2 px-5 font-bold">
              Schedule Interview
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
