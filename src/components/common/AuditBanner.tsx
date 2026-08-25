import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

export const AuditBanner: React.FC<{ actionText?: string; className?: string }> = ({
  actionText = 'Access to candidate profiles and personal documents is logged in accordance with the Digital Personal Data Protection Act, 2023 (DPDP Act).',
  className = ''
}) => {
  return (
    <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-[#123A63]/5 border border-[#123A63]/15 text-[#123A63] text-xs ${className}`}>
      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#123A63]/10 flex items-center justify-center">
        <Lock className="w-3 h-3 text-[#123A63]" />
      </div>
      <div className="flex-1 font-medium leading-relaxed">
        <span className="font-semibold">Security & Audit Notice:</span> {actionText}
      </div>
      <ShieldCheck className="w-4 h-4 text-[#007D82] flex-shrink-0 hidden sm:block" />
    </div>
  );
};
