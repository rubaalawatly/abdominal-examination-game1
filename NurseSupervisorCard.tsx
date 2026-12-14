import React, { useState } from 'react';
import rubaPortrait from '../assets/images/ruba_nurse_portrait_1797229844384.jpg';

/**
 * Compact hospital staff identification card for the supervising nurse.
 * Always displays name and title in English regardless of application language.
 */
export const NurseSupervisorCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      dir="ltr"
      className={`inline-flex items-center gap-2 bg-gradient-to-b from-sky-50/90 to-white border border-sky-200/90 rounded-lg shadow-xs overflow-hidden shrink-0 ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1'
      }`}
      aria-label="Supervising Nurse ID Card: Ruba Alawatly"
    >
      {/* Subtle Hospital Avatar Frame */}
      <div
        className={`relative rounded-md overflow-hidden border border-sky-200 bg-sky-100 shrink-0 ${
          compact ? 'w-7 h-7' : 'w-8 h-8'
        }`}
      >
        {!imgError ? (
          <img
            src={rubaPortrait}
            alt="Ruba Alawatly, Supervising Nurse"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <svg
            viewBox="0 0 36 36"
            className="w-full h-full"
            aria-hidden="true"
          >
            <rect width="36" height="36" fill="#e0f2fe" />
            <path d="M9 17c0-6.5 4-11 9-11s9 4.5 9 11v7H9v-7z" fill="#e2e8f0" />
            <circle cx="18" cy="14" r="5.2" fill="#eab394" />
            <path d="M12 19c1.8 2.8 4 4 6 4s4.2-1.2 6-4l1.5 6h-15z" fill="#e2e8f0" />
            <path d="M8 34c0-5.5 4.5-9.5 10-9.5s10 4 10 9.5" fill="#0369a1" />
            <path
              d="M14 25c0 4 2 6 4 6s4-2 4-6"
              fill="none"
              stroke="#0f172a"
              strokeWidth="1.3"
            />
            <circle cx="22" cy="29" r="1.4" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.7" />
          </svg>
        )}
      </div>

      {/* Exact English Nurse Identity & Hospital Role */}
      <div className="leading-tight min-w-0 text-left">
        <div className="text-[11px] font-bold text-slate-900 whitespace-nowrap tracking-tight">
          Ruba Alawatly
        </div>
        <div className="text-[10px] font-semibold text-sky-700 whitespace-nowrap">
          Supervising Nurse
        </div>
      </div>
    </div>
  );
};
