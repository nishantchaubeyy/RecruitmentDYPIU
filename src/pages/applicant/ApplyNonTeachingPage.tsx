import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Job, EducationEntry, ExperienceEntry, ReferenceEntry, ApplicationDocument } from '../../types';
import { AuditBanner } from '../../components/common/AuditBanner';
import {
  User,
  GraduationCap,
  Briefcase,
  Award,
  FileText,
  ShieldCheck,
  Eye,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2
} from 'lucide-react';

export const ApplyNonTeachingPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [autoSavedTime, setAutoSavedTime] = useState('Just now');

  // Step 1: Personal Details
  const [personalDetails, setPersonalDetails] = useState({
    firstName: currentUser.name.split(' ')[0] || 'Amit',
    lastName: currentUser.name.split(' ')[1] || 'Verma',
    email: currentUser.email,
    phone: currentUser.phone || '+91 97112 34567',
    alternatePhone: '',
    dob: '1992-11-20',
    gender: 'Male',
    nationality: 'Indian',
    currentAddress: 'Flat 301, Marvel Enclave, Viman Nagar, Pune 411014',
    permanentAddress: 'Flat 301, Marvel Enclave, Viman Nagar, Pune 411014'
  });

  // Step 2: Education
  const [education, setEducation] = useState<EducationEntry[]>([
    {
      id: 'edu-nt-1',
      degree: 'B.Tech in Electronics & Telecommunications',
      fieldOfStudy: 'Networking & Telecommunications',
      institution: 'MIT World Peace University, Pune',
      universityBoard: 'MIT-WPU',
      yearOfPassing: '2014',
      scorePercentageOrCgpa: '76.4%'
    }
  ]);

  // Step 3: Professional Experience
  const [experience, setExperience] = useState<ExperienceEntry[]>([
    {
      id: 'exp-nt-1',
      designation: 'Senior Network Administrator',
      organization: 'Infosys Ltd, Hinjawadi Pune',
      fromDate: '2019-03-01',
      isCurrent: true,
      responsibilitiesSummary: 'Managing Cisco nexus core switches, ASA firewalls, VPN tunnels for campus connecting 4000+ employees.'
    }
  ]);

  // Step 4: Skills
  const [skills, setSkills] = useState<string[]>([
    'Cisco CCNP',
    'Fortinet Firewalls',
    'VLAN/BGP/OSPF',
    'VMware ESXi',
    'AWS Cloud Networking'
  ]);
  const [newSkill, setNewSkill] = useState('');

  // Step 5: Certifications
  const [certifications, setCertifications] = useState<string[]>([
    'Cisco Certified Network Professional (CCNP Enterprise)',
    'AWS Certified Solutions Architect – Associate'
  ]);
  const [newCert, setNewCert] = useState('');

  // Step 6: References
  const [references, setReferences] = useState<ReferenceEntry[]>([
    {
      id: 'ref-nt-1',
      name: 'Sunil Nair',
      designation: 'Delivery Manager – IT Infrastructure',
      organization: 'Infosys Ltd',
      email: 'sunil_nair@infosys.com',
      phone: '+91 99220 54321',
      relation: 'Reporting Manager'
    }
  ]);

  // Step 7: Documents
  const [documents, setDocuments] = useState<ApplicationDocument[]>([
    {
      id: 'doc-nt-1',
      documentType: 'Updated Resume',
      fileName: 'Amit_Verma_Senior_Network_Engineer.pdf',
      fileSize: '0.9 MB',
      uploadedAt: '2026-08-15 10:40',
      verified: true
    },
    {
      id: 'doc-nt-2',
      documentType: 'CCNP & AWS Certificates',
      fileName: 'Certifications_CCNP_AWS.pdf',
      fileSize: '1.8 MB',
      uploadedAt: '2026-08-15 10:42',
      verified: true
    }
  ]);

  // Step 8: Declaration
  const [declarationAgreed, setDeclarationAgreed] = useState(false);

  useEffect(() => {
    if (jobId) {
      const found = StorageService.getJobById(jobId);
      if (found) setJob(found);
    }
  }, [jobId]);

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#123A63]">Job Opportunity Not Found</h2>
        <Link to="/careers" className="btn-primary text-xs py-2 px-4 inline-block">
          Browse Vacancies
        </Link>
      </div>
    );
  }

  const stepsList = [
    { num: 1, label: 'Personal Details' },
    { num: 2, label: 'Education' },
    { num: 3, label: 'Professional Experience' },
    { num: 4, label: 'Skills' },
    { num: 5, label: 'Certifications' },
    { num: 6, label: 'References' },
    { num: 7, label: 'Documents' },
    { num: 8, label: 'Declaration' },
    { num: 9, label: 'Preview & Submit' }
  ];

  const handleNext = () => {
    if (currentStep < 9) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinalSubmit = () => {
    if (!declarationAgreed) {
      showToast('Please confirm and agree to the formal declaration before submitting.', 'warning');
      return;
    }

    if (StorageService.checkDuplicate(job.id, personalDetails.email)) {
      showToast('You have already submitted an application for this position.', 'error');
      return;
    }

    const newApp = StorageService.createApplication({
      jobId: job.id,
      jobTitle: job.title,
      jobCategory: 'Non-Teaching',
      institute: job.institute,
      department: job.department,
      applicantId: currentUser.id,
      applicantName: `${personalDetails.firstName} ${personalDetails.lastName}`,
      applicantEmail: personalDetails.email,
      applicantPhone: personalDetails.phone,
      currentStep: 9,
      personalDetails,
      education,
      experience,
      skills,
      certifications,
      references,
      documents,
      declarationAgreed: true
    });

    showToast('Non-Teaching application submitted successfully!', 'success');
    navigate('/application-success', {
      state: {
        application: newApp,
        jobTitle: job.title,
        institute: job.institute
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-50 text-[#279B63] text-xs font-bold px-2.5 py-1 rounded border border-emerald-200 uppercase">
              Non-Teaching Recruitment Application
            </span>
            <span className="text-xs text-[#5F6B7A] font-mono">{job.referenceNumber}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#5F6B7A]">
            <span className="w-2 h-2 rounded-full bg-[#279B63]"></span>
            <span>Draft Auto-saved</span>
          </div>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#123A63]">
            {job.title}
          </h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            {job.institute} • {job.department}
          </p>
        </div>
      </div>

      {/* Multi-Step Wizard Indicator */}
      <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs overflow-x-auto">
        <div className="flex items-center justify-between min-w-[650px] text-xs font-medium">
          {stepsList.map(step => {
            const isDone = step.num < currentStep;
            const isCurrent = step.num === currentStep;

            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setCurrentStep(step.num)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded transition ${
                  isCurrent
                    ? 'font-bold text-[#279B63] bg-emerald-50'
                    : isDone
                    ? 'text-[#279B63] hover:bg-gray-50'
                    : 'text-[#5F6B7A] hover:bg-gray-50'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    isCurrent
                      ? 'bg-[#279B63] text-white'
                      : isDone
                      ? 'bg-[#279B63] text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.num}
                </div>
                <span className="whitespace-nowrap">{step.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-6 sm:p-8 space-y-6">
        {/* Step 1: Personal Details */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-[#279B63]" />
              Step 1: Personal & Contact Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  required
                  value={personalDetails.firstName}
                  onChange={e => setPersonalDetails({ ...personalDetails, firstName: e.target.value })}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  required
                  value={personalDetails.lastName}
                  onChange={e => setPersonalDetails({ ...personalDetails, lastName: e.target.value })}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  required
                  value={personalDetails.email}
                  onChange={e => setPersonalDetails({ ...personalDetails, email: e.target.value })}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={personalDetails.phone}
                  onChange={e => setPersonalDetails({ ...personalDetails, phone: e.target.value })}
                  className="form-input text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Education */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#279B63]" />
                Step 2: Educational Qualifications
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEducation([
                    ...education,
                    {
                      id: `edu-nt-${Date.now()}`,
                      degree: '',
                      fieldOfStudy: '',
                      institution: '',
                      universityBoard: '',
                      yearOfPassing: '',
                      scorePercentageOrCgpa: ''
                    }
                  ])
                }
                className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Qualification</span>
              </button>
            </div>

            <div className="space-y-3">
              {education.map((edu, idx) => (
                <div key={edu.id} className="p-4 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="form-label">Degree / Diploma *</label>
                      <input
                        type="text"
                        required
                        value={edu.degree}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].degree = e.target.value;
                          setEducation(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="form-label">Specialization</label>
                      <input
                        type="text"
                        value={edu.fieldOfStudy}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].fieldOfStudy = e.target.value;
                          setEducation(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="form-label">University / Board</label>
                      <input
                        type="text"
                        value={edu.universityBoard}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].universityBoard = e.target.value;
                          setEducation(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Professional Experience */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#279B63]" />
              Step 3: Professional Experience History
            </h2>

            <div className="space-y-3">
              {experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="form-label">Designation *</label>
                      <input
                        type="text"
                        required
                        value={exp.designation}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].designation = e.target.value;
                          setExperience(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="form-label">Company / Organization *</label>
                      <input
                        type="text"
                        required
                        value={exp.organization}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].organization = e.target.value;
                          setExperience(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Skills */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#279B63]" />
              Step 4: Key Operational & Technical Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((s, idx) => (
                <span key={idx} className="px-3 py-1 bg-emerald-50 text-[#279B63] border border-emerald-200 rounded text-xs font-semibold">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Certifications */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#279B63]" />
              Step 5: Professional Certifications
            </h2>
            <div className="flex flex-wrap gap-2">
              {certifications.map((c, idx) => (
                <span key={idx} className="px-3 py-1 bg-blue-50 text-[#123A63] border border-blue-200 rounded text-xs font-semibold">
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: References */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-[#279B63]" />
              Step 6: Professional References
            </h2>
            {references.map((r, idx) => (
              <div key={r.id} className="p-3 bg-gray-50 rounded border border-gray-200 text-xs">
                <div className="font-bold text-[#123A63]">{r.name}</div>
                <div className="text-[#5F6B7A]">{r.designation} - {r.organization} ({r.email})</div>
              </div>
            ))}
          </div>
        )}

        {/* Step 7: Documents */}
        {currentStep === 7 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#279B63]" />
              Step 7: Supporting Documents
            </h2>
            <div className="space-y-2">
              {documents.map(d => (
                <div key={d.id} className="p-3 bg-gray-50 rounded border border-gray-200 text-xs flex justify-between">
                  <span>{d.fileName} ({d.documentType})</span>
                  <span className="text-[#279B63] font-bold">Attached</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 8: Declaration */}
        {currentStep === 8 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#279B63]" />
              Step 8: Declaration
            </h2>
            <div className="p-4 bg-gray-50 rounded text-xs text-[#5F6B7A] leading-relaxed">
              I certify that all statements made in this non-teaching application are true and complete.
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={declarationAgreed}
                onChange={e => setDeclarationAgreed(e.target.checked)}
                className="rounded text-[#279B63]"
              />
              <span>I confirm and agree to this declaration. *</span>
            </label>
          </div>
        )}

        {/* Step 9: Preview & Submit */}
        {currentStep === 9 && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#279B63]" />
              Step 9: Final Review & Submission
            </h2>
            <div className="p-4 bg-gray-50 rounded border border-gray-200 space-y-2">
              <div className="font-bold text-[#123A63]">{job.title}</div>
              <div>Applicant: {personalDetails.firstName} {personalDetails.lastName} ({personalDetails.email})</div>
              <div>Documents: {documents.length} files attached</div>
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="pt-6 border-t border-[#DCE3EA] flex items-center justify-between gap-4">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="btn-secondary text-xs py-2 px-4 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
          ) : (
            <Link to={`/jobs/${job.id}`} className="btn-secondary text-xs py-2 px-4">
              Cancel
            </Link>
          )}

          {currentStep < 9 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-6 py-2 bg-[#279B63] hover:bg-[#208152] text-white text-xs font-bold rounded-md shadow-xs"
            >
              <span>Save & Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="btn-primary text-xs py-2.5 px-8 font-bold shadow-md flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#279B63]" />
              <span>Submit Non-Teaching Application</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
