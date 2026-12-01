import React from 'react';

export function BrandLogo({ compact = false, darkText = true }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src="/images/logo.png"
        alt="CareFlow Medical"
        className="w-10 h-10 object-contain scale-110 drop-shadow-xs shrink-0"
      />
      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-[15px] font-bold tracking-tight ${
              darkText ? 'text-slate-900 dark:text-white' : 'text-white'
            }`}
          >
            CareFlow Medical
          </div>
          <div
            className={`text-[11px] font-medium ${
              darkText ? 'text-slate-500 dark:text-slate-400' : 'text-blue-100'
            }`}
          >
            Clinic Management
          </div>
        </div>
      )}
    </div>
  );
}