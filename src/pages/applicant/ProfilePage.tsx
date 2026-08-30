import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase,
  BookOpen,
  Award,
  Save,
  Plus,
  Trash2,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const { showToast } = useToast();

  const [personal, setPersonal] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: currentUser.phone || '',
    gender: currentUser.gender || 'Male',
    dob: currentUser.dob || '',
    nationality: currentUser.nationality || 'Indian',
    currentAddress: currentUser.currentAddress || '',
    permanentAddress: currentUser.permanentAddress || ''
  });

  const [skills, setSkills] = useState<string[]>(currentUser.skills || []);
  const [newSkill, setNewSkill] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Persist all editable master-profile fields (used to prefill applications).
    updateCurrentUser({
      name: personal.name,
      phone: personal.phone,
      gender: personal.gender,
      dob: personal.dob,
      nationality: personal.nationality,
      currentAddress: personal.currentAddress,
      permanentAddress: personal.permanentAddress,
      skills
    });
    showToast('Candidate profile updated successfully', 'success');
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Candidate Master Profile</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Your master credentials auto-populate across new Teaching and Non-Teaching job applications.
          </p>
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-[#279B63] bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
          <ShieldCheck className="w-4 h-4" />
          <span>Profile Verified</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal & Contact Details */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
            <User className="w-4 h-4 text-[#007D82]" />
            1. Personal & Contact Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                required
                value={personal.name}
                onChange={e => setPersonal({ ...personal, name: e.target.value })}
                className="form-input text-xs"
              />
            </div>

            <div>
              <label className="form-label">Email Address (Read-only)</label>
              <input
                type="email"
                disabled
                value={personal.email}
                className="form-input text-xs bg-gray-100 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="form-label">Mobile Number *</label>
              <input
                type="tel"
                required
                value={personal.phone}
                onChange={e => setPersonal({ ...personal, phone: e.target.value })}
                className="form-input text-xs"
              />
            </div>

            <div>
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                value={personal.dob}
                onChange={e => setPersonal({ ...personal, dob: e.target.value })}
                className="form-input text-xs"
              />
            </div>

            <div>
              <label className="form-label">Gender</label>
              <select
                value={personal.gender}
                onChange={e => setPersonal({ ...personal, gender: e.target.value })}
                className="form-input text-xs"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="form-label">Nationality</label>
              <input
                type="text"
                value={personal.nationality}
                onChange={e => setPersonal({ ...personal, nationality: e.target.value })}
                className="form-input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="form-label">Current Address</label>
              <textarea
                rows={2}
                value={personal.currentAddress}
                onChange={e => setPersonal({ ...personal, currentAddress: e.target.value })}
                className="form-input text-xs"
              />
            </div>

            <div>
              <label className="form-label">Permanent Address</label>
              <textarea
                rows={2}
                value={personal.permanentAddress}
                onChange={e => setPersonal({ ...personal, permanentAddress: e.target.value })}
                className="form-input text-xs"
              />
            </div>
          </div>
        </div>

        {/* Skills & Competencies */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
            <Award className="w-4 h-4 text-[#007D82]" />
            2. Core Competencies & Skills
          </h2>

          <div className="flex flex-wrap gap-2">
            {skills.map(skill => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F0F5FA] border border-[#B4CCE4] text-xs font-semibold text-[#123A63]"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-gray-400 hover:text-red-600 ml-1"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 max-w-sm pt-2">
            <input
              type="text"
              value={newSkill}
              onChange={e => setNewSkill(e.target.value)}
              placeholder="Add skill (e.g. PyTorch, NLP)..."
              className="form-input text-xs flex-1"
            />
            <button
              type="button"
              onClick={addSkill}
              className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-[#DCE3EA] shadow-2xs">
          <div className="text-xs text-[#5F6B7A] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#279B63]" />
            <span>Changes persist to your applicant workspace</span>
          </div>
          <button
            type="submit"
            className="btn-primary text-xs py-2.5 px-6 font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile Updates</span>
          </button>
        </div>
      </form>
    </div>
  );
};
