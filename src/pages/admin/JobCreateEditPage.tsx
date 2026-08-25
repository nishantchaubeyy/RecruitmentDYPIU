import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { JobCategory, EmploymentType } from '../../types';
import { INSTITUTES_AND_DEPARTMENTS } from '../../data/mockData';
import {
  Briefcase,
  Building,
  GraduationCap,
  Save,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2
} from 'lucide-react';

export const JobCreateEditPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [formSection, setFormSection] = useState<1 | 2 | 3>(1);

  // Section 1: Basic Information
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<JobCategory>('Teaching');
  const [institute, setInstitute] = useState('School of Engineering & Technology');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Full-time');
  const [location, setLocation] = useState('Akurdi Campus, Pune');
  const [positions, setPositions] = useState(1);

  // Section 2: Role Details
  const [minQualification, setMinQualification] = useState('');
  const [minExperience, setMinExperience] = useState(2);
  const [salaryBand, setSalaryBand] = useState('UGC 7th CPC Level 10 (₹57,700 – ₹1,82,400)');
  const [overview, setOverview] = useState('');
  const [responsibilities, setResponsibilities] = useState<string[]>([
    'Deliver undergraduate and postgraduate academic courses aligned with NEP 2020.',
    'Lead sponsored research projects and mentor postgraduate student dissertations.'
  ]);
  const [newResp, setNewResp] = useState('');
  const [requirements, setRequirements] = useState<string[]>([
    'Ph.D. degree from a recognized University or Institute of National Importance.',
    'Minimum 2 publications in SCI/Scopus indexed peer-reviewed journals.'
  ]);
  const [newReq, setNewReq] = useState('');
  const [skills, setSkills] = useState<string[]>(['Academic Pedagogy', 'Research Mentorship', 'Curriculum Design']);
  const [newSkill, setNewSkill] = useState('');

  // Section 3: Application Settings
  const [deadline, setDeadline] = useState('2026-10-30');
  const [requiredDocuments, setRequiredDocuments] = useState<string[]>([
    'Curriculum Vitae',
    'Ph.D. / Degree Certificates',
    'Experience Certificates',
    'Selected Research Papers'
  ]);

  const institutesList = Object.keys(INSTITUTES_AND_DEPARTMENTS);
  const departmentsList = INSTITUTES_AND_DEPARTMENTS[institute] || [];

  const handleInstituteChange = (inst: string) => {
    setInstitute(inst);
    const deps = INSTITUTES_AND_DEPARTMENTS[inst] || [];
    if (deps.length > 0) setDepartment(deps[0]);
  };

  const handleSave = (status: 'Draft' | 'Published') => {
    if (!title.trim() || !minQualification.trim()) {
      showToast('Please fill in the Position Title and Minimum Qualification.', 'error');
      setFormSection(1);
      return;
    }

    const created = StorageService.createJob({
      title,
      category,
      institute,
      department,
      employmentType,
      location,
      positions,
      deadline,
      status,
      minExperience,
      minQualification,
      salaryBand,
      overview: overview || `Opportunity for ${title} at ${institute}, DYPIU Pune.`,
      responsibilities,
      requirements,
      skills,
      requiredDocuments
    }, currentUser);

    showToast(`Vacancy ${status === 'Published' ? 'published live' : 'saved as draft'} with reference ${created.referenceNumber}`, 'success');
    navigate('/admin/jobs');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-2 text-xs text-[#5F6B7A] mb-1">
            <Link to="/admin/jobs" className="hover:text-[#123A63]">Vacancies</Link>
            <span>/</span>
            <span className="font-semibold text-[#123A63]">Create Vacancy</span>
          </nav>
          <h1 className="text-xl font-bold text-[#123A63]">Create University Vacancy</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave('Draft')}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save as Draft</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave('Published')}
            className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 shadow-sm font-bold"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Publish Vacancy</span>
          </button>
        </div>
      </div>

      {/* Step Tabs */}
      <div className="flex border-b border-[#DCE3EA] bg-white rounded-t-xl px-6 pt-3 gap-6 text-xs font-bold">
        {[
          { num: 1, label: '1. Basic Information' },
          { num: 2, label: '2. Role Details & Eligibility' },
          { num: 3, label: '3. Application Settings & Deadline' }
        ].map(tab => (
          <button
            key={tab.num}
            type="button"
            onClick={() => setFormSection(tab.num as 1 | 2 | 3)}
            className={`pb-3 border-b-2 transition ${
              formSection === tab.num
                ? 'border-[#007D82] text-[#007D82]'
                : 'border-transparent text-[#5F6B7A] hover:text-[#123A63]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Content */}
      <div className="bg-white rounded-b-xl border-x border-b border-[#DCE3EA] p-6 sm:p-8 shadow-card space-y-6">
        {/* Section 1: Basic Information */}
        {formSection === 1 && (
          <div className="space-y-4">
            <div>
              <label className="form-label">Position Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Assistant Professor (Robotics & Automation)"
                className="form-input text-xs font-semibold text-[#123A63]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as JobCategory)}
                  className="form-input text-xs"
                >
                  <option value="Teaching">Teaching Faculty</option>
                  <option value="Non-Teaching">Non-Teaching / Administrative</option>
                </select>
              </div>

              <div>
                <label className="form-label">Employment Type *</label>
                <select
                  value={employmentType}
                  onChange={e => setEmploymentType(e.target.value as EmploymentType)}
                  className="form-input text-xs"
                >
                  <option value="Full-time">Full-time Regular</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract / Research Fellowship</option>
                  <option value="Adjunct">Adjunct Faculty</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">School / Institute *</label>
                <select
                  value={institute}
                  onChange={e => handleInstituteChange(e.target.value)}
                  className="form-input text-xs"
                >
                  {institutesList.map(inst => (
                    <option key={inst} value={inst}>{inst}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Department / Center *</label>
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="form-input text-xs"
                >
                  {departmentsList.map(dep => (
                    <option key={dep} value={dep}>{dep}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Number of Positions *</label>
                <input
                  type="number"
                  min={1}
                  value={positions}
                  onChange={e => setPositions(parseInt(e.target.value) || 1)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Campus Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="form-input text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* Section 2: Role Details */}
        {formSection === 2 && (
          <div className="space-y-4">
            <div>
              <label className="form-label">Role Overview / Summary</label>
              <textarea
                rows={3}
                value={overview}
                onChange={e => setOverview(e.target.value)}
                placeholder="Brief institutional context and expectations for this vacancy..."
                className="form-input text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Minimum Educational Qualification *</label>
                <input
                  type="text"
                  required
                  value={minQualification}
                  onChange={e => setMinQualification(e.target.value)}
                  placeholder="e.g. Ph.D. in Computer Science or related field"
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="form-label">Min. Experience (Years) *</label>
                <input
                  type="number"
                  min={0}
                  value={minExperience}
                  onChange={e => setMinExperience(parseInt(e.target.value) || 0)}
                  className="form-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Salary Band / Pay Scale *</label>
              <input
                type="text"
                value={salaryBand}
                onChange={e => setSalaryBand(e.target.value)}
                className="form-input text-xs"
              />
            </div>

            {/* Responsibilities */}
            <div>
              <label className="form-label">Key Responsibilities</label>
              <div className="space-y-2">
                {responsibilities.map((r, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <span className="flex-1 p-2 bg-gray-50 rounded border border-gray-200">{r}</span>
                    <button
                      type="button"
                      onClick={() => setResponsibilities(responsibilities.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newResp}
                  onChange={e => setNewResp(e.target.value)}
                  placeholder="Add duty..."
                  className="form-input text-xs flex-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newResp.trim()) {
                      setResponsibilities([...responsibilities, newResp.trim()]);
                      setNewResp('');
                    }
                  }}
                  className="btn-secondary text-xs px-3"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Settings & Deadline */}
        {formSection === 3 && (
          <div className="space-y-4">
            <div>
              <label className="form-label">Application Submission Deadline *</label>
              <input
                type="date"
                required
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                className="form-input text-xs max-w-xs"
              />
              <span className="text-[11px] text-[#5F6B7A] mt-1 block">
                The portal automatically closes public applications once this date is reached.
              </span>
            </div>

            <div>
              <label className="form-label">Mandatory Candidate Documents</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {requiredDocuments.map((doc, idx) => (
                  <span key={idx} className="px-3 py-1 bg-teal-50 text-[#007D82] border border-teal-200 rounded text-xs font-semibold">
                    {doc}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation Controls */}
        <div className="pt-6 border-t border-[#DCE3EA] flex items-center justify-between">
          {formSection > 1 ? (
            <button
              type="button"
              onClick={() => setFormSection((formSection - 1) as 1 | 2)}
              className="btn-secondary text-xs py-2 px-4 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Section</span>
            </button>
          ) : (
            <Link to="/admin/jobs" className="btn-secondary text-xs py-2 px-4">
              Cancel
            </Link>
          )}

          {formSection < 3 ? (
            <button
              type="button"
              onClick={() => setFormSection((formSection + 1) as 2 | 3)}
              className="btn-teal text-xs py-2 px-6 font-bold flex items-center gap-1.5"
            >
              <span>Next Section</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSave('Published')}
              className="btn-primary text-xs py-2.5 px-6 font-bold flex items-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-[#279B63]" />
              <span>Publish Vacancy to Public Portal</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
