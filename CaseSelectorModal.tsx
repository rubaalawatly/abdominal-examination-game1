import React from 'react';
import { CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { CLINICAL_CASES } from '../data/clinicalCases';
import { localizeCase } from '../data/clinicalCasesAr';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { ClinicalCase, GameMode, SavedCaseProgress } from '../types/clinical';

interface CaseSelectorModalProps {
  isOpen: boolean;
  currentCaseId: string;
  currentMode: GameMode;
  lang: Language;
  progressMap: Record<string, SavedCaseProgress>;
  onSelectCase: (clinicalCase: ClinicalCase, mode: GameMode) => void;
  onChangeMode: (mode: GameMode) => void;
  onClose: () => void;
}

export const CaseSelectorModal: React.FC<CaseSelectorModalProps> = ({
  isOpen,
  currentCaseId,
  currentMode,
  lang,
  progressMap,
  onSelectCase,
  onChangeMode,
  onClose,
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];
  const cl = t.caseLibrary;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-library-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 id="case-library-title" className="text-lg font-semibold text-slate-900">
              {cl.title}
            </h2>
            <p className="text-sm text-slate-600">{cl.subtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center p-1 bg-slate-200/80 rounded-lg" role="group">
              <button
                type="button"
                onClick={() => onChangeMode('training')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentMode === 'training'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {t.trainingMode}
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('examination')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentMode === 'examination'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {t.examinationMode}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
              aria-label="Close case library"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode explanation + Disclaimer */}
        <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
          <div>
            {currentMode === 'training' ? (
              <span>
                <strong className="text-sky-800 font-semibold">{t.trainingMode}:</strong> {cl.trainingDesc}
              </span>
            ) : (
              <span>
                <strong className="text-slate-900 font-semibold">{t.examinationMode}:</strong> {cl.examDesc}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-amber-800 shrink-0">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>{t.disclaimerFull}</span>
          </div>
        </div>

        {/* 12 Cases Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CLINICAL_CASES.map((baseCase) => {
            const c = localizeCase(baseCase, lang);
            const isActive = c.id === currentCaseId;
            const prog = progressMap[c.id];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectCase(baseCase, currentMode);
                  onClose();
                }}
                className={`text-start p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  isActive
                    ? 'border-sky-600 bg-sky-50/50 ring-1 ring-sky-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular">
                      {cl.casePrefix} {String(c.caseNumber).padStart(2, '0')} · {cl.difficulty[c.difficulty]}
                    </span>
                    {prog && (
                      <span className="flex items-center gap-1 text-emerald-700 font-medium font-mono-tabular">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {cl.bestScore} {prog.bestScore}/100
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {c.patientName}, {c.age} {cl.sex[c.sex]} — {c.chiefComplaint}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-mono-tabular text-slate-500">
                  <span>HR {c.vitals.hr} · BP {c.vitals.bp.replace(' mmHg', '')}</span>
                  <span className="text-sky-700 font-sans font-medium">
                    {isActive ? cl.activeCase : cl.loadCase}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
