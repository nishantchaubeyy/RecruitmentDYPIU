import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  Send,
  Building,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'Teaching Recruitment',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Recruitment inquiry submitted. Our HR desk will respond within 2 working days.', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-[#007D82]">
          Recruitment Helpdesk
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123A63]">
          Contact DYPIU Recruitment Cell
        </h1>
        <p className="text-xs sm:text-sm text-[#5F6B7A]">
          Have questions regarding open vacancies, qualifications, or technical application submission? Reach out to our HR recruitment coordinators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact Info Sidebar */}
        <div className="md:col-span-1 space-y-6">
          <div className="card-dypiu p-6 bg-white space-y-6">
            <h3 className="font-bold text-sm text-[#123A63] uppercase tracking-wider border-b border-[#DCE3EA] pb-3">
              Office Information
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#007D82] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#123A63]">Campus Address</div>
                  <div className="text-[#5F6B7A] leading-relaxed mt-0.5">
                    Central Administrative Block, Sector 29, Nigdi Pradhikaran, Akurdi, Pune, Maharashtra 411044
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#007D82] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#123A63]">Recruitment Email</div>
                  <div className="text-[#5F6B7A] mt-0.5">
                    careers@dypiu.ac.in<br />
                    faculty.recruitment@dypiu.ac.in
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#007D82] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#123A63]">Helpline Phone</div>
                  <div className="text-[#5F6B7A] mt-0.5">
                    +91 20 2765 3054 / 58
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#007D82] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#123A63]">Working Hours</div>
                  <div className="text-[#5F6B7A] mt-0.5">
                    Monday – Friday: 9:00 AM – 5:30 PM<br />
                    Saturday: 9:00 AM – 1:30 PM
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-2">
          <div className="card-dypiu p-6 sm:p-8 bg-white">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#279B63] mx-auto" />
                <h3 className="text-lg font-bold text-[#123A63]">Inquiry Submitted Successfully</h3>
                <p className="text-xs text-[#5F6B7A] max-w-sm mx-auto">
                  Thank you for contacting the DYPIU Recruitment Cell. A member of our Human Resources team will respond to your registered email shortly.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', category: 'Teaching Recruitment', subject: '', message: '' });
                  }}
                  className="btn-outline-navy text-xs py-2 px-4 mt-2"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-bold text-base text-[#123A63] border-b border-[#DCE3EA] pb-3">
                  Submit Recruitment Query
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="form-input text-xs"
                      placeholder="e.g. Dr. Ramesh Kulkarni"
                    />
                  </div>

                  <div>
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="form-input text-xs"
                      placeholder="candidate@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="form-input text-xs"
                      placeholder="+91 98000 00000"
                    />
                  </div>

                  <div>
                    <label className="form-label">Query Category</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="form-input text-xs"
                    >
                      <option value="Teaching Recruitment">Teaching Faculty Application</option>
                      <option value="Non-Teaching Recruitment">Non-Teaching / Administrative Role</option>
                      <option value="Document Upload Assistance">Document Upload Issue</option>
                      <option value="Status & Reference Inquiry">Status & Reference Number Query</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label">Subject *</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="form-input text-xs"
                    placeholder="Brief summary of your inquiry"
                  />
                </div>

                <div>
                  <label className="form-label">Message / Details *</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    className="form-input text-xs"
                    placeholder="Please include position reference number if applicable..."
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-[#5F6B7A] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#279B63]" />
                    <span>Official University Communication</span>
                  </span>
                  <button
                    type="submit"
                    className="btn-primary text-xs py-2.5 px-6 font-bold flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Query</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
