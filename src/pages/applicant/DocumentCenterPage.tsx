import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { ApplicationDocument } from '../../types';
import { AuditBanner } from '../../components/common/AuditBanner';
import {
  FolderLock,
  UploadCloud,
  FileText,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  RefreshCw,
  Plus
} from 'lucide-react';

export const DocumentCenterPage: React.FC = () => {
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<ApplicationDocument[]>([
    {
      id: 'doc-101',
      documentType: 'Curriculum Vitae / Resume',
      fileName: 'Dr_Rajesh_Sharma_Academic_CV_2026.pdf',
      fileSize: '1.4 MB',
      uploadedAt: '2026-08-11 14:10',
      verified: true
    },
    {
      id: 'doc-102',
      documentType: 'Doctoral Degree & Transcripts',
      fileName: 'IIT_Bombay_PhD_Degree_Provisional.pdf',
      fileSize: '2.9 MB',
      uploadedAt: '2026-08-11 14:15',
      verified: true
    },
    {
      id: 'doc-103',
      documentType: 'Experience & Relieving Letters',
      fileName: 'Symbiosis_Experience_Certificates.pdf',
      fileSize: '1.8 MB',
      uploadedAt: '2026-08-11 14:20',
      verified: true
    },
    {
      id: 'doc-104',
      documentType: 'Selected Publications & Reprints',
      fileName: 'IEEE_Transactions_Q1_Papers.pdf',
      fileSize: '4.2 MB',
      uploadedAt: '2026-08-11 14:25',
      verified: true
    },
    {
      id: 'doc-105',
      documentType: 'Government Identity Proof',
      fileName: 'Aadhaar_National_ID_Card.pdf',
      fileSize: '0.6 MB',
      uploadedAt: '2026-08-11 14:28',
      verified: true
    }
  ]);

  const [selectedType, setSelectedType] = useState('Curriculum Vitae / Resume');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const documentTypes = [
    'Curriculum Vitae / Resume',
    'Cover Letter',
    'Doctoral Degree & Transcripts',
    'Postgraduate (M.Tech/M.Sc) Certificates',
    'Undergraduate (B.Tech/B.Sc) Certificates',
    'Experience & Relieving Letters',
    'Selected Publications & Reprints',
    'Government Identity Proof (Aadhaar/Passport)',
    'Other Supporting Documents'
  ];

  const handleSimulatedUpload = (file: File) => {
    // Validation
    const validExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
    const fileExt = file.name.split('.').pop()?.toLowerCase() || '';

    if (!validExtensions.includes(fileExt)) {
      showToast('Invalid file format. Only PDF, JPG, and PNG are accepted.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size exceeds the 5 MB limit.', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress(15);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);

          const newDoc: ApplicationDocument = {
            id: `doc-${Date.now()}`,
            documentType: selectedType,
            fileName: file.name,
            fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            verified: true
          };

          setDocuments(prevDocs => [newDoc, ...prevDocs]);
          showToast(`${file.name} uploaded successfully to Document Center`, 'success');
          return 0;
        }
        return prev + 25;
      });
    }, 200);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleSimulatedUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleSimulatedUpload(e.target.files[0]);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDocuments(documents.filter(d => d.id !== id));
    showToast(`Removed "${name}" from your vault`, 'info');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Document Center & Vault</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Store and manage your verified degree certificates, CV, and ID documents for quick attachment.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#007D82] bg-teal-50 px-3 py-1.5 rounded-full border border-teal-200">
          <FolderLock className="w-4 h-4" />
          <span>{documents.length} Stored Documents</span>
        </div>
      </div>

      <AuditBanner actionText="Document access by university scrutiny committees is securely recorded in the immutable audit log under DPDP Act 2023." />

      {/* Upload Box */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
          <UploadCloud className="w-4 h-4 text-[#007D82]" />
          Upload New Credential Document
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="form-label">Document Category *</label>
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="form-input text-xs"
            >
              {documentTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <span className="text-[10px] text-[#5F6B7A] mt-1 block">
              Format: PDF, JPG, PNG (Max: 5 MB)
            </span>
          </div>

          <div className="sm:col-span-2">
            <div
              onDragOver={e => e.preventDefault()}
              onDrop={handleFileDrop}
              className="border-2 border-dashed border-[#B4CCE4] hover:border-[#007D82] bg-gray-50/70 hover:bg-teal-50/30 rounded-xl p-6 text-center transition cursor-pointer relative"
            >
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileInput}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <UploadCloud className="w-8 h-8 text-[#007D82] mx-auto mb-2" />
              <div className="text-xs font-bold text-[#123A63]">
                Drag and drop your file here, or <span className="text-[#007D82] underline">browse files</span>
              </div>
              <p className="text-[10px] text-[#5F6B7A] mt-1">
                Accepted: PDF, JPEG, PNG (Capped at 5 MB per document)
              </p>
            </div>
          </div>
        </div>

        {uploading && (
          <div className="space-y-1.5 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex justify-between text-xs font-semibold text-[#123A63]">
              <span>Uploading & encrypting document...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-blue-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#007D82] h-full transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stored Documents List */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE3EA] flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#123A63]">Stored Credentials</h3>
          <span className="text-xs text-[#5F6B7A]">Ready for multi-step applications</span>
        </div>

        <div className="divide-y divide-[#DCE3EA]">
          {documents.map(doc => (
            <div key={doc.id} className="p-4 sm:p-5 hover:bg-[#F0F5FA]/40 transition flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 truncate">
                <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-200 text-[#007D82] flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-[#123A63] truncate">{doc.fileName}</div>
                  <div className="text-[11px] text-[#5F6B7A] flex items-center gap-2 mt-0.5">
                    <span className="font-semibold text-[#007D82]">{doc.documentType}</span>
                    <span>•</span>
                    <span>{doc.fileSize}</span>
                    <span>•</span>
                    <span className="hidden sm:inline">Uploaded: {doc.uploadedAt}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] font-bold text-[#279B63] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 hidden sm:inline">
                  Verified
                </span>
                <button
                  onClick={() => showToast(`Opening document preview for "${doc.fileName}"`, 'info')}
                  className="p-1.5 text-gray-500 hover:text-[#123A63] hover:bg-gray-100 rounded transition"
                  title="Preview"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(doc.id, doc.fileName)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
