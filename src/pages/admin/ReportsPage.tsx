import React, { useState, useEffect } from 'react';
import { StorageService } from '../../services/storageService';
import { Job, Application } from '../../types';
import { useToast } from '../../context/ToastContext';
import { INSTITUTES_AND_DEPARTMENTS } from '../../data/mockData';
import {
  BarChart3,
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  Building,
  Filter,
  TrendingUp,
  Award,
  Users,
  Briefcase
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  // Filter States
  const [selectedInstitute, setSelectedInstitute] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setJobs(StorageService.getJobs());
    setApplications(StorageService.getApplications());
  }, []);

  const filteredApplications = applications.filter(a => {
    const matchInst = selectedInstitute === 'All' || a.institute === selectedInstitute;
    const matchCat = selectedCategory === 'All' || a.jobCategory === selectedCategory;
    return matchInst && matchCat;
  });

  const filteredJobs = jobs.filter(j => {
    const matchInst = selectedInstitute === 'All' || j.institute === selectedInstitute;
    const matchCat = selectedCategory === 'All' || j.category === selectedCategory;
    return matchInst && matchCat;
  });

  const totalVacancies = filteredJobs.length;
  const totalApps = filteredApplications.length;
  const shortlisted = filteredApplications.filter(a => a.status === 'Shortlisted').length;
  const underReview = filteredApplications.filter(a => a.status === 'Under Review').length;
  const interviewed = filteredApplications.filter(a => a.status === 'Interview Scheduled' || a.status === 'Interview Completed').length;
  const selected = filteredApplications.filter(a => a.status === 'Selected').length;
  const rejected = filteredApplications.filter(a => a.status === 'Rejected' || a.status === 'Not Selected').length;

  // Funnel counts derived from real data; percentages relative to total received.
  const pct = (n: number) => (totalApps > 0 ? Math.round((n / totalApps) * 100) : 0);
  const passedScreening = underReview + shortlisted + interviewed + selected;
  const funnel = [
    { label: 'Applications Received', count: totalApps, color: 'bg-[#123A63]', pct: pct(totalApps) },
    { label: 'Passed Initial Eligibility Screening', count: passedScreening, color: 'bg-[#007D82]', pct: pct(passedScreening) },
    { label: 'Shortlisted for Technical Presentation', count: shortlisted + interviewed + selected, color: 'bg-[#279B63]', pct: pct(shortlisted + interviewed + selected) },
    { label: 'Interviewed by Selection Panel', count: interviewed + selected, color: 'bg-indigo-600', pct: pct(interviewed + selected) },
    { label: 'Final Selected / Appointed', count: selected, color: 'bg-emerald-600', pct: pct(selected) }
  ];

  const handleExport = (format: 'CSV' | 'PDF') => {
    if (format === 'PDF') {
      // Use the browser's print-to-PDF for a formatted report.
      showToast('Opening print dialog — choose "Save as PDF".', 'info');
      window.print();
      return;
    }
    // Real CSV export of the (filtered) position-wise summary.
    const headers = ['Position,Reference,Category,Institute,Openings,Applications,Shortlisted,Status'];
    const rows = filteredJobs.map(j => {
      const jApps = filteredApplications.filter(a => a.jobId === j.id);
      const jShort = jApps.filter(a => ['Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Selected'].includes(a.status));
      return `"${j.title}","${j.referenceNumber}","${j.category}","${j.institute}",${j.positions},${jApps.length},${jShort.length},"${j.status}"`;
    });
    const csv = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `DYPIU_Recruitment_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Recruitment analytics exported to CSV.', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Recruitment Reports & Analytics</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Statistical breakdown of applicant volumes, conversion funnels, and school-level distribution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('CSV')}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#279B63]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleExport('PDF')}
            className="btn-primary text-xs py-1.5 px-3.5 flex items-center gap-1.5 font-bold shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF Dossier</span>
          </button>
        </div>
      </div>

      {/* Filter Ribbon */}
      <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#007D82]" />
          <span className="font-bold text-[#5F6B7A] uppercase tracking-wider">Report Filter:</span>
        </div>

        <div>
          <select
            value={selectedInstitute}
            onChange={e => setSelectedInstitute(e.target.value)}
            className="bg-gray-50 border border-[#DCE3EA] rounded px-2.5 py-1 text-xs text-[#172033]"
          >
            <option value="All">All Schools & Institutes</option>
            {Object.keys(INSTITUTES_AND_DEPARTMENTS).map(inst => (
              <option key={inst} value={inst}>{inst}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-gray-50 border border-[#DCE3EA] rounded px-2.5 py-1 text-xs text-[#172033]"
          >
            <option value="All">All Categories</option>
            <option value="Teaching">Teaching Positions</option>
            <option value="Non-Teaching">Non-Teaching Positions</option>
          </select>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-[#5F6B7A] uppercase">Total Vacancies</span>
          <div className="text-2xl font-black text-[#123A63]">{totalVacancies}</div>
          <div className="text-[10px] text-[#5F6B7A]">Approved posts</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-[#5F6B7A] uppercase">Total Candidates</span>
          <div className="text-2xl font-black text-[#007D82]">{totalApps}</div>
          <div className="text-[10px] text-[#5F6B7A]">Dossiers filed</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-[#5F6B7A] uppercase">Under Review</span>
          <div className="text-2xl font-black text-blue-600">{underReview}</div>
          <div className="text-[10px] text-[#5F6B7A]">Scrutiny phase</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-[#5F6B7A] uppercase">Shortlisted</span>
          <div className="text-2xl font-black text-[#279B63]">{shortlisted}</div>
          <div className="text-[10px] text-[#5F6B7A]">Ready for board</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-[#5F6B7A] uppercase">Interviewed</span>
          <div className="text-2xl font-black text-indigo-600">{interviewed}</div>
          <div className="text-[10px] text-[#5F6B7A]">Evaluated</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-[#5F6B7A] uppercase">Ineligible / Rejected</span>
          <div className="text-2xl font-black text-[#C94949]">{rejected}</div>
          <div className="text-[10px] text-[#5F6B7A]">Not qualified</div>
        </div>
      </div>

      {/* Recruitment Funnel Card */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63]">
          Recruitment Conversion Funnel
        </h3>

        <div className="space-y-3">
          {funnel.map((bar, idx) => (
            <div key={idx} className="space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-[#172033]">
                <span>{bar.label}</span>
                <span>{bar.count} Candidates ({bar.pct}%)</span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`${bar.color} h-full rounded-full transition-all duration-500`}
                  style={{ width: `${bar.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Breakdown by Vacancy Table */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE3EA]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#123A63]">
            Position-Wise Recruitment Summary
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA]">
              <tr>
                <th className="px-6 py-3">Position Title</th>
                <th className="px-4 py-3">School / Institute</th>
                <th className="px-4 py-3">Openings</th>
                <th className="px-4 py-3">Applications</th>
                <th className="px-4 py-3">Shortlisted</th>
                <th className="px-6 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3EA]">
              {filteredJobs.map(j => {
                const jApps = filteredApplications.filter(a => a.jobId === j.id);
                const jShort = jApps.filter(a => a.status === 'Shortlisted' || a.status === 'Interview Scheduled' || a.status === 'Interview Completed');
                return (
                  <tr key={j.id} className="hover:bg-[#F0F5FA]/40 transition">
                    <td className="px-6 py-3 font-bold text-[#123A63]">{j.title}</td>
                    <td className="px-4 py-3 text-[#5F6B7A]">{j.institute}</td>
                    <td className="px-4 py-3 text-center">{j.positions}</td>
                    <td className="px-4 py-3 font-bold text-[#007D82] text-center">{jApps.length}</td>
                    <td className="px-4 py-3 font-bold text-[#279B63] text-center">{jShort.length}</td>
                    <td className="px-6 py-3 text-right">
                      <span className="text-[11px] font-semibold text-[#123A63]">{j.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
