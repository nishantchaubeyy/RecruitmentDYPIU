import React, { useState, useEffect } from 'react';
import { StorageService } from '../../services/storageService';
import { Interview, InterviewEvaluation } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/common/Modal';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Users,
  Award,
  CheckCircle2,
  Plus,
  Star,
  Sparkles,
  Search,
  Building
} from 'lucide-react';

export const InterviewsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [activeTab, setActiveTab] = useState<'schedule' | 'calendar'>('schedule');
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

  // Scorecard state
  const [academicScore, setAcademicScore] = useState(9);
  const [domainScore, setDomainScore] = useState(8);
  const [commScore, setCommScore] = useState(9);
  const [recommendation, setRecommendation] = useState<'Strongly Recommend' | 'Recommend' | 'Neutral' | 'Do Not Recommend'>('Strongly Recommend');
  const [evalComments, setEvalComments] = useState('');

  useEffect(() => {
    loadInterviews();
  }, []);

  const loadInterviews = () => {
    setInterviews(StorageService.getInterviews());
  };

  const handleOpenEval = (int: Interview) => {
    setSelectedInterview(int);
    setAcademicScore(8);
    setDomainScore(8);
    setCommScore(8);
    setRecommendation('Strongly Recommend');
    setEvalComments('');
    setEvalModalOpen(true);
  };

  const handleSubmitScorecard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInterview) return;

    StorageService.submitInterviewEvaluation(
      selectedInterview.id,
      {
        evaluatorName: currentUser.name,
        evaluatorRole: currentUser.role === 'selection_committee' ? 'Selection Committee' : 'HR Panel Member',
        academicScore,
        domainScore,
        communicationScore: commScore,
        recommendation,
        comments: evalComments || 'Candidate demonstrated strong pedagogical foundation and clear research vision.'
      },
      currentUser
    );

    showToast('Interview evaluation scorecard submitted and recorded in audit log', 'success');
    setEvalModalOpen(false);
    loadInterviews();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#007D82]">
            Version 2 Recruitment Module
          </div>
          <h1 className="text-xl font-bold text-[#123A63]">Interview Management & Evaluations</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Coordinate selection board calendars, panel member assignments, and technical evaluation scorecards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
              activeTab === 'schedule'
                ? 'bg-[#123A63] text-white shadow-xs'
                : 'bg-gray-100 text-[#5F6B7A] hover:bg-gray-200'
            }`}
          >
            List Schedule
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
              activeTab === 'calendar'
                ? 'bg-[#123A63] text-white shadow-xs'
                : 'bg-gray-100 text-[#5F6B7A] hover:bg-gray-200'
            }`}
          >
            Calendar View
          </button>
        </div>
      </div>

      {/* List View */}
      {activeTab === 'schedule' ? (
        <div className="space-y-4">
          {interviews.map(item => {
            const isCompleted = item.status === 'Completed';
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-[#DCE3EA] p-5 sm:p-6 shadow-card space-y-4 hover:border-[#007D82]/50 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#123A63] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {item.applicationReferenceNumber}
                    </span>
                    <h3 className="text-base font-bold text-[#123A63] mt-1">
                      {item.candidateName}
                    </h3>
                    <div className="text-xs text-[#5F6B7A]">
                      {item.jobTitle} • <span className="text-[#172033] font-medium">{item.institute}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                        isCompleted
                          ? 'bg-emerald-50 text-[#279B63] border-emerald-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* Logistics Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center gap-2 text-[#172033]">
                    <Calendar className="w-4 h-4 text-[#007D82]" />
                    <span><strong>Date:</strong> {item.scheduledDate}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[#172033]">
                    <Clock className="w-4 h-4 text-[#007D82]" />
                    <span><strong>Time:</strong> {item.startTime} – {item.endTime}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[#172033]">
                    <Video className="w-4 h-4 text-[#007D82]" />
                    <span><strong>Mode:</strong> {item.mode}</span>
                  </div>

                  <div className="sm:col-span-3 flex items-start gap-2 text-xs bg-gray-50 p-2.5 rounded border border-gray-200">
                    <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                    <span><strong>Venue / Link:</strong> {item.meetingLinkOrVenue}</span>
                  </div>

                  <div className="sm:col-span-3 text-xs text-[#5F6B7A]">
                    <strong>Assigned Selection Board:</strong> {item.panelMembers.join(', ')}
                  </div>
                </div>

                {/* Evaluations & Scorecard Action */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100">
                  {item.evaluations.length > 0 ? (
                    <div className="text-xs text-[#279B63] font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Evaluated by {item.evaluations[0].evaluatorName} (Recommendation: {item.evaluations[0].recommendation})</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#5F6B7A]">
                      Awaiting technical scorecard submission
                    </div>
                  )}

                  {!isCompleted && (
                    <button
                      onClick={() => handleOpenEval(item)}
                      className="btn-teal text-xs py-1.5 px-4 font-bold flex items-center gap-1.5 shadow-xs"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Submit Evaluation Scorecard</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Calendar View Placeholder */
        <div className="bg-white rounded-xl border border-[#DCE3EA] p-8 shadow-card text-center space-y-4">
          <Calendar className="w-12 h-12 text-[#007D82] mx-auto" />
          <h3 className="text-base font-bold text-[#123A63]">Recruitment Interview Calendar</h3>
          <p className="text-xs text-[#5F6B7A] max-w-md mx-auto">
            1 interview scheduled for 28 August 2026 (Dr. Meenakshi Sundaram • Bio-Engineering).
          </p>
          <div className="inline-block p-4 rounded-lg bg-[#F0F5FA] border border-[#B4CCE4] text-xs text-left max-w-sm">
            <div className="font-bold text-[#123A63]">Fri, 28 Aug • 11:00 AM</div>
            <div className="text-[#007D82] font-semibold">Dr. Meenakshi Sundaram</div>
            <div className="text-[11px] text-[#5F6B7A]">Board Room 2 & Google Meet (Hybrid)</div>
          </div>
        </div>
      )}

      {/* Evaluation Rubric Modal */}
      {selectedInterview && (
        <Modal
          isOpen={evalModalOpen}
          onClose={() => setEvalModalOpen(false)}
          title="Selection Board Evaluation Scorecard"
          subtitle={`Candidate: ${selectedInterview.candidateName} (${selectedInterview.jobTitle})`}
        >
          <form onSubmit={handleSubmitScorecard} className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <label className="form-label">Academic Pedagogy (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={academicScore}
                  onChange={e => setAcademicScore(parseInt(e.target.value) || 1)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Research & Domain (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={domainScore}
                  onChange={e => setDomainScore(parseInt(e.target.value) || 1)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Communication (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={commScore}
                  onChange={e => setCommScore(parseInt(e.target.value) || 1)}
                  className="form-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Committee Recommendation *</label>
              <select
                value={recommendation}
                onChange={e => setRecommendation(e.target.value as any)}
                className="form-input text-xs font-semibold text-[#123A63]"
              >
                <option value="Strongly Recommend">Strongly Recommend for Appointment</option>
                <option value="Recommend">Recommend (Subject to background verification)</option>
                <option value="Neutral">Waitlist / Standby</option>
                <option value="Do Not Recommend">Do Not Recommend</option>
              </select>
            </div>

            <div>
              <label className="form-label">Confidential Technical Assessment Comments *</label>
              <textarea
                rows={3}
                required
                value={evalComments}
                onChange={e => setEvalComments(e.target.value)}
                placeholder="Detail technical strengths, publication depth, and teaching demonstration..."
                className="form-input text-xs"
              />
            </div>

            <div className="pt-3 border-t border-[#DCE3EA] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEvalModalOpen(false)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary text-xs py-2 px-6 font-bold"
              >
                Submit Scorecard
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
