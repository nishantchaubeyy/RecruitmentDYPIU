import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Job, EducationEntry, ExperienceEntry, PublicationEntry, ReferenceEntry, ApplicationDocument } from '../../types';
import { AuditBanner } from '../../components/common/AuditBanner';
import { isJobClosed } from '../../utils/jobStatus';
import {
  User,
  GraduationCap,
  Briefcase,
  BookOpen,
  Award,
  CheckSquare,
  FileText,
  ShieldCheck,
  Eye,
  ArrowRight,
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  UploadCloud,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const ApplyTeachingPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [autoSavedTime, setAutoSavedTime] = useState('Just now');

  const [firstNameSeed, ...restName] = currentUser.name.trim().split(' ');

  // Step 1: Personal Details — prefilled ONLY from the signed-in candidate's own profile.
  const [personalDetails, setPersonalDetails] = useState({
    firstName: currentUser.isGuest ? '' : firstNameSeed || '',
    lastName: currentUser.isGuest ? '' : restName.join(' '),
    email: currentUser.isGuest ? '' : currentUser.email,
    phone: currentUser.phone || '',
    alternatePhone: '',
    dob: currentUser.dob || '',
    gender: currentUser.gender || 'Male',
    nationality: currentUser.nationality || 'Indian',
    categoryQuota: 'General',
    currentAddress: currentUser.currentAddress || '',
    permanentAddress: currentUser.permanentAddress || '',
    linkedinUrl: '',
    googleScholarUrl: ''
  });

  // Step 2: Academic Qualifications
  const [education, setEducation] = useState<EducationEntry[]>([
    {
      id: `edu-${Date.now()}`,
      degree: '',
      fieldOfStudy: '',
      institution: '',
      universityBoard: '',
      yearOfPassing: '',
      scorePercentageOrCgpa: ''
    }
  ]);

  // Step 3: Teaching Experience
  const [experience, setExperience] = useState<ExperienceEntry[]>([
    {
      id: `exp-${Date.now()}`,
      designation: '',
      organization: '',
      fromDate: '',
      isCurrent: false,
      responsibilitiesSummary: '',
      subjectsTaught: ''
    }
  ]);

  // Step 4: Research & Publications
  const [publications, setPublications] = useState<PublicationEntry[]>([]);

  // Step 5: Certifications
  const [certifications, setCertifications] = useState<string[]>([]);
  const [newCert, setNewCert] = useState('');

  // Step 6: Skills (seeded from the candidate's saved profile skills)
  const [skills, setSkills] = useState<string[]>(currentUser.skills || []);
  const [newSkill, setNewSkill] = useState('');

  // Step 7: References
  const [references, setReferences] = useState<ReferenceEntry[]>([
    { id: `ref-${Date.now()}-a`, name: '', designation: '', organization: '', email: '', phone: '', relation: '' },
    { id: `ref-${Date.now()}-b`, name: '', designation: '', organization: '', email: '', phone: '', relation: '' }
  ]);

  // Step 8: Documents — pulled from the candidate's own Document Center vault.
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);

  // Step 9: Declaration
  const [declarationAgreed, setDeclarationAgreed] = useState(false);

  useEffect(() => {
    if (jobId) {
      const found = StorageService.getJobById(jobId);
      if (found) {
        setJob(found);
      }
    }
  }, [jobId]);

  // Attach the candidate's stored documents from the Document Center.
  useEffect(() => {
    setDocuments(StorageService.getDocuments(currentUser.id));
  }, [currentUser.id]);

  // Autosave simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setAutoSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 20000);
    return () => clearInterval(timer);
  }, []);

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

  if (isJobClosed(job)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#123A63]">Applications Closed</h2>
        <p className="text-sm text-[#5F6B7A]">
          The deadline for this vacancy has passed. Please browse other open opportunities.
        </p>
        <Link to="/careers" className="btn-primary text-xs py-2 px-4 inline-block">
          Browse Vacancies
        </Link>
      </div>
    );
  }

  const stepsList = [
    { num: 1, label: 'Personal Details' },
    { num: 2, label: 'Qualifications' },
    { num: 3, label: 'Teaching Experience' },
    { num: 4, label: 'Research & Papers' },
    { num: 5, label: 'Certifications' },
    { num: 6, label: 'Skills' },
    { num: 7, label: 'References' },
    { num: 8, label: 'Documents' },
    { num: 9, label: 'Declaration' },
    { num: 10, label: 'Preview & Submit' }
  ];

  // Returns an error message if the given step is incomplete, else null.
  const validateStep = (step: number): string | null => {
    const p = personalDetails;
    switch (step) {
      case 1:
        if (!p.firstName.trim() || !p.lastName.trim()) return 'Please enter your first and last name.';
        if (!p.email.trim()) return 'Please enter your email address.';
        if (!p.phone.trim()) return 'Please enter your mobile number.';
        if (!p.dob) return 'Please enter your date of birth.';
        if (!p.currentAddress.trim() || !p.permanentAddress.trim()) return 'Please enter your current and permanent address.';
        return null;
      case 2:
        if (education.length === 0) return 'Add at least one academic qualification.';
        if (education.some(e => !e.degree.trim() || !e.institution.trim() || !e.yearOfPassing.trim()))
          return 'Each qualification needs a degree, institute, and year of passing.';
        return null;
      case 7:
        if (references.filter(r => r.name.trim() && r.email.trim()).length < 2)
          return 'Please provide at least two referees with a name and email.';
        return null;
      case 8:
        if (documents.length === 0)
          return 'No documents found. Please upload your credentials in the Document Center first.';
        return null;
      default:
        return null;
    }
  };

  const handleNext = () => {
    const error = validateStep(currentStep);
    if (error) {
      showToast(error, 'warning');
      return;
    }
    if (currentStep < 10) {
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
    // Re-validate every gated step before allowing submission.
    for (const step of [1, 2, 7, 8]) {
      const error = validateStep(step);
      if (error) {
        showToast(error, 'warning');
        setCurrentStep(step);
        return;
      }
    }

    if (!declarationAgreed) {
      showToast('Please confirm and agree to the formal declaration before submitting.', 'warning');
      setCurrentStep(9);
      return;
    }

    // Check duplicate
    if (StorageService.checkDuplicate(job.id, personalDetails.email)) {
      showToast('You have already submitted an application for this position.', 'error');
      return;
    }

    const newApp = StorageService.createApplication({
      jobId: job.id,
      jobTitle: job.title,
      jobCategory: 'Teaching',
      institute: job.institute,
      department: job.department,
      applicantId: currentUser.id,
      applicantName: `${personalDetails.firstName} ${personalDetails.lastName}`,
      applicantEmail: personalDetails.email,
      applicantPhone: personalDetails.phone,
      currentStep: 10,
      personalDetails,
      education,
      experience,
      publications,
      skills,
      certifications,
      references,
      documents,
      declarationAgreed: true
    });

    showToast('Teaching application submitted successfully!', 'success');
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
            <span className="bg-teal-50 text-[#007D82] text-xs font-bold px-2.5 py-1 rounded border border-teal-200 uppercase">
              Teaching Faculty Application
            </span>
            <span className="text-xs text-[#5F6B7A] font-mono">{job.referenceNumber}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#5F6B7A]">
            <span className="w-2 h-2 rounded-full bg-[#E8892E]"></span>
            <span>Draft in progress — submit to finalize (not auto-saved)</span>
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
        <div className="flex items-center justify-between min-w-[700px] text-xs font-medium">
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
                    ? 'font-bold text-[#007D82] bg-teal-50'
                    : isDone
                    ? 'text-[#279B63] hover:bg-gray-50'
                    : 'text-[#5F6B7A] hover:bg-gray-50'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    isCurrent
                      ? 'bg-[#007D82] text-white'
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

      {/* Step Content Container */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card p-6 sm:p-8 space-y-6">
        {/* Step 1: Personal Details */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-[#007D82]" />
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

              <div>
                <label className="form-label">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={personalDetails.dob}
                  onChange={e => setPersonalDetails({ ...personalDetails, dob: e.target.value })}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Gender</label>
                <select
                  value={personalDetails.gender}
                  onChange={e => setPersonalDetails({ ...personalDetails, gender: e.target.value })}
                  className="form-input text-xs"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="form-label">LinkedIn Profile URL</label>
                <input
                  type="url"
                  value={personalDetails.linkedinUrl}
                  onChange={e => setPersonalDetails({ ...personalDetails, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Google Scholar / Scopus Profile URL</label>
                <input
                  type="url"
                  value={personalDetails.googleScholarUrl}
                  onChange={e => setPersonalDetails({ ...personalDetails, googleScholarUrl: e.target.value })}
                  placeholder="https://scholar.google.com/citations?user=..."
                  className="form-input text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="form-label">Current Address *</label>
                <textarea
                  rows={2}
                  required
                  value={personalDetails.currentAddress}
                  onChange={e => setPersonalDetails({ ...personalDetails, currentAddress: e.target.value })}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Permanent Address *</label>
                <textarea
                  rows={2}
                  required
                  value={personalDetails.permanentAddress}
                  onChange={e => setPersonalDetails({ ...personalDetails, permanentAddress: e.target.value })}
                  className="form-input text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Qualifications */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#007D82]" />
                Step 2: Academic Qualifications (Ph.D. & Degrees)
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEducation([
                    ...education,
                    {
                      id: `edu-${Date.now()}`,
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
                <span>Add Degree</span>
              </button>
            </div>

            <div className="space-y-4">
              {education.map((edu, idx) => (
                <div key={edu.id} className="p-4 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-3 relative">
                  <div className="flex justify-between items-center text-xs font-bold text-[#123A63]">
                    <span>Degree #{idx + 1}</span>
                    {education.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setEducation(education.filter(e => e.id !== edu.id))}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="form-label">Degree Title *</label>
                      <input
                        type="text"
                        required
                        value={edu.degree}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].degree = e.target.value;
                          setEducation(upd);
                        }}
                        placeholder="e.g. Ph.D. in Computer Science"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Specialization / Discipline *</label>
                      <input
                        type="text"
                        required
                        value={edu.fieldOfStudy}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].fieldOfStudy = e.target.value;
                          setEducation(upd);
                        }}
                        placeholder="e.g. Artificial Intelligence"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Institute / College *</label>
                      <input
                        type="text"
                        required
                        value={edu.institution}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].institution = e.target.value;
                          setEducation(upd);
                        }}
                        placeholder="e.g. IIT Bombay"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">University / Board *</label>
                      <input
                        type="text"
                        required
                        value={edu.universityBoard}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].universityBoard = e.target.value;
                          setEducation(upd);
                        }}
                        placeholder="e.g. IIT Bombay / SPPU"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Year of Passing *</label>
                      <input
                        type="text"
                        required
                        value={edu.yearOfPassing}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].yearOfPassing = e.target.value;
                          setEducation(upd);
                        }}
                        placeholder="e.g. 2021"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">CGPA / Percentage *</label>
                      <input
                        type="text"
                        required
                        value={edu.scorePercentageOrCgpa}
                        onChange={e => {
                          const upd = [...education];
                          upd[idx].scorePercentageOrCgpa = e.target.value;
                          setEducation(upd);
                        }}
                        placeholder="e.g. 9.4 CGPA or 85%"
                        className="form-input text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Teaching Experience */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#007D82]" />
                Step 3: Teaching & Academic Experience
              </h2>
              <button
                type="button"
                onClick={() =>
                  setExperience([
                    ...experience,
                    {
                      id: `exp-${Date.now()}`,
                      designation: '',
                      organization: '',
                      fromDate: '',
                      isCurrent: false,
                      responsibilitiesSummary: '',
                      subjectsTaught: ''
                    }
                  ])
                }
                className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Position</span>
              </button>
            </div>

            <div className="space-y-4">
              {experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold text-[#123A63]">
                    <span>Experience Entry #{idx + 1}</span>
                    {experience.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setExperience(experience.filter(e => e.id !== exp.id))}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="form-label">Designation / Role *</label>
                      <input
                        type="text"
                        required
                        value={exp.designation}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].designation = e.target.value;
                          setExperience(upd);
                        }}
                        placeholder="e.g. Assistant Professor"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">University / College / Organization *</label>
                      <input
                        type="text"
                        required
                        value={exp.organization}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].organization = e.target.value;
                          setExperience(upd);
                        }}
                        placeholder="e.g. Symbiosis Institute of Technology"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Start Date *</label>
                      <input
                        type="date"
                        required
                        value={exp.fromDate}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].fromDate = e.target.value;
                          setExperience(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">End Date (Leave blank if current)</label>
                      <input
                        type="date"
                        value={exp.toDate || ''}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].toDate = e.target.value;
                          setExperience(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="form-label">Subjects & Courses Taught</label>
                      <input
                        type="text"
                        value={exp.subjectsTaught || ''}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].subjectsTaught = e.target.value;
                          setExperience(upd);
                        }}
                        placeholder="e.g. Deep Learning, NLP, Data Structures"
                        className="form-input text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="form-label">Key Pedagogical Responsibilities & Achievements</label>
                      <textarea
                        rows={2}
                        value={exp.responsibilitiesSummary}
                        onChange={e => {
                          const upd = [...experience];
                          upd[idx].responsibilitiesSummary = e.target.value;
                          setExperience(upd);
                        }}
                        placeholder="Describe course outcomes, doctoral advising, departmental duties..."
                        className="form-input text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Research & Publications */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-[#123A63] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#007D82]" />
                Step 4: Research Publications & Patents
              </h2>
              <button
                type="button"
                onClick={() =>
                  setPublications([
                    ...publications,
                    {
                      id: `pub-${Date.now()}`,
                      title: '',
                      journalOrConference: '',
                      publicationType: 'Journal',
                      year: '2024',
                      doiOrLink: '',
                      indexedIn: 'Scopus / SCI'
                    }
                  ])
                }
                className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Publication</span>
              </button>
            </div>

            <div className="space-y-4">
              {publications.map((pub, idx) => (
                <div key={pub.id} className="p-4 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold text-[#123A63]">
                    <span>Publication #{idx + 1}</span>
                    {publications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setPublications(publications.filter(p => p.id !== pub.id))}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="sm:col-span-2">
                      <label className="form-label">Paper / Article Title *</label>
                      <input
                        type="text"
                        required
                        value={pub.title}
                        onChange={e => {
                          const upd = [...publications];
                          upd[idx].title = e.target.value;
                          setPublications(upd);
                        }}
                        placeholder="e.g. Multi-modal Attention in Low-Resource Dialects"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Journal / Conference Name *</label>
                      <input
                        type="text"
                        required
                        value={pub.journalOrConference}
                        onChange={e => {
                          const upd = [...publications];
                          upd[idx].journalOrConference = e.target.value;
                          setPublications(upd);
                        }}
                        placeholder="e.g. IEEE Transactions on Neural Networks"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Indexing (SCI / Scopus / UGC-CARE) *</label>
                      <input
                        type="text"
                        value={pub.indexedIn || ''}
                        onChange={e => {
                          const upd = [...publications];
                          upd[idx].indexedIn = e.target.value;
                          setPublications(upd);
                        }}
                        placeholder="e.g. SCI Q1 (Impact Factor: 10.4)"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">Year of Publication</label>
                      <input
                        type="text"
                        value={pub.year}
                        onChange={e => {
                          const upd = [...publications];
                          upd[idx].year = e.target.value;
                          setPublications(upd);
                        }}
                        placeholder="e.g. 2023"
                        className="form-input text-xs"
                      />
                    </div>

                    <div>
                      <label className="form-label">DOI / Paper Link</label>
                      <input
                        type="text"
                        value={pub.doiOrLink || ''}
                        onChange={e => {
                          const upd = [...publications];
                          upd[idx].doiOrLink = e.target.value;
                          setPublications(upd);
                        }}
                        placeholder="10.1109/..."
                        className="form-input text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Certifications */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#007D82]" />
              Step 5: Professional & Pedagogical Certifications
            </h2>

            <div className="flex flex-wrap gap-2">
              {certifications.map((cert, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded bg-teal-50 border border-teal-200 text-xs font-semibold text-[#007D82] flex items-center gap-2"
                >
                  <span>{cert}</span>
                  <button
                    type="button"
                    onClick={() => setCertifications(certifications.filter((_, i) => i !== idx))}
                    className="text-teal-700 hover:text-red-600"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-md pt-2">
              <input
                type="text"
                value={newCert}
                onChange={e => setNewCert(e.target.value)}
                placeholder="Add certification (e.g. NVIDIA Educator)..."
                className="form-input text-xs flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  if (newCert.trim()) {
                    setCertifications([...certifications, newCert.trim()]);
                    setNewCert('');
                  }
                }}
                className="btn-secondary text-xs px-4"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Skills */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#007D82]" />
              Step 6: Technical & Teaching Competencies
            </h2>

            <div className="flex flex-wrap gap-2">
              {skills.map((sk, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded bg-blue-50 border border-blue-200 text-xs font-semibold text-[#123A63] flex items-center gap-2"
                >
                  <span>{sk}</span>
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((_, i) => i !== idx))}
                    className="text-blue-700 hover:text-red-600"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-md pt-2">
              <input
                type="text"
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                placeholder="Add skill (e.g. PyTorch, NLP)..."
                className="form-input text-xs flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  if (newSkill.trim()) {
                    setSkills([...skills, newSkill.trim()]);
                    setNewSkill('');
                  }
                }}
                className="btn-secondary text-xs px-4"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Step 7: References */}
        {currentStep === 7 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-[#007D82]" />
              Step 7: Academic & Professional Referees (Minimum 2)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {references.map((ref, idx) => (
                <div key={ref.id} className="p-4 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-3">
                  <div className="text-xs font-bold text-[#123A63]">Referee #{idx + 1}</div>
                  <div className="space-y-2 text-xs">
                    <div>
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={ref.name}
                        onChange={e => {
                          const upd = [...references];
                          upd[idx].name = e.target.value;
                          setReferences(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="form-label">Designation & Institute *</label>
                      <input
                        type="text"
                        required
                        value={ref.designation}
                        onChange={e => {
                          const upd = [...references];
                          upd[idx].designation = e.target.value;
                          setReferences(upd);
                        }}
                        className="form-input text-xs"
                      />
                    </div>
                    <div>
                      <label className="form-label">Official Email *</label>
                      <input
                        type="email"
                        required
                        value={ref.email}
                        onChange={e => {
                          const upd = [...references];
                          upd[idx].email = e.target.value;
                          setReferences(upd);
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

        {/* Step 8: Documents */}
        {currentStep === 8 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#007D82]" />
              Step 8: Document Verification & Attachments
            </h2>

            <p className="text-xs text-[#5F6B7A]">
              The following verified documents from your Document Center will be attached to this application dossier:
            </p>

            <div className="space-y-2.5">
              {documents.map(doc => (
                <div key={doc.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#007D82]" />
                    <div>
                      <span className="font-semibold text-[#123A63]">{doc.fileName}</span>
                      <span className="text-[11px] text-[#5F6B7A] block">{doc.documentType} • {doc.fileSize}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#279B63] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Ready
                  </span>
                </div>
              ))}
            </div>

            <AuditBanner actionText="Uploaded candidate documents will be accessible only to authorized DYPIU scrutiny committee members." />
          </div>
        )}

        {/* Step 9: Declaration */}
        {currentStep === 9 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#007D82]" />
              Step 9: Candidate Declaration & Consent
            </h2>

            <div className="p-4 bg-[#F7F9FC] rounded-lg border border-[#DCE3EA] text-xs text-[#5F6B7A] space-y-3 leading-relaxed">
              <p>
                1. I hereby declare that all entries made in this application form and the attached documents are true, complete, and correct to the best of my knowledge and belief.
              </p>
              <p>
                2. In the event of any information being found false or incorrect, or ineligibility being detected before or after the selection/appointment, my candidature will stand cancelled automatically.
              </p>
              <p>
                3. I agree to abide by the rules, regulations, and statutes of Dr. D. Y. Patil International University, Pune.
              </p>
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 text-xs text-[#172033] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={declarationAgreed}
                  onChange={e => setDeclarationAgreed(e.target.checked)}
                  className="mt-0.5 rounded text-[#007D82] focus:ring-[#007D82]"
                />
                <span>
                  I have carefully read, understood, and accept the declaration conditions stated above. *
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Step 10: Preview & Submit */}
        {currentStep === 10 && (
          <div className="space-y-6">
            <h2 className="text-base font-bold text-[#123A63] border-b border-gray-100 pb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#007D82]" />
              Step 10: Final Read-Only Review & Submission
            </h2>

            <div className="p-4 bg-teal-50/70 rounded-lg border border-teal-200 text-xs text-[#007D82]">
              Please review all entries below before final submission. Once submitted, an immutable application reference number will be generated.
            </div>

            {/* Review Sections */}
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
                <div className="font-bold text-[#123A63]">Target Position</div>
                <div className="text-sm font-semibold text-[#007D82]">{job.title}</div>
                <div className="text-[#5F6B7A]">{job.institute} • {job.department}</div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                <div className="font-bold text-[#123A63]">Candidate Contact</div>
                <div>Name: {personalDetails.firstName} {personalDetails.lastName}</div>
                <div>Email: {personalDetails.email} | Phone: {personalDetails.phone}</div>
                <div>Current Address: {personalDetails.currentAddress}</div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                <div className="font-bold text-[#123A63]">Academic Credentials ({education.length})</div>
                {education.map(e => (
                  <div key={e.id} className="text-[#5F6B7A]">
                    • <strong>{e.degree}</strong> from {e.institution} ({e.scorePercentageOrCgpa}, {e.yearOfPassing})
                  </div>
                ))}
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                <div className="font-bold text-[#123A63]">Attached Documents ({documents.length})</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {documents.map(d => (
                    <div key={d.id} className="text-[#5F6B7A] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#279B63]" />
                      <span>{d.fileName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Controls */}
        <div className="pt-6 border-t border-[#DCE3EA] flex items-center justify-between gap-4">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="btn-secondary text-xs py-2 px-4 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Step</span>
            </button>
          ) : (
            <Link to={`/jobs/${job.id}`} className="btn-secondary text-xs py-2 px-4">
              Cancel & Exit
            </Link>
          )}

          {currentStep < 10 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-teal text-xs py-2 px-6 font-bold flex items-center gap-1.5"
            >
              <span>Save & Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="btn-primary text-xs py-2.5 px-8 font-extrabold shadow-md flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#279B63]" />
              <span>Submit Formal Application</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
