import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  X,
} from 'lucide-react';
import { CLINICAL_CASES } from '../data/clinicalCases';
import { localizeCase } from '../data/clinicalCasesAr';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  ClinicalCase,
  EvaluationBreakdown,
  ExamActionRecord,
  GameMode,
  StudentDocumentation,
} from '../types/clinical';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  clinicalCase: ClinicalCase;
  mode: GameMode;
  lang: Language;
  actions: ExamActionRecord[];
  documentation: StudentDocumentation;
  onChangeDocumentation: (doc: StudentDocumentation) => void;
  evaluation: EvaluationBreakdown | null;
  onSubmitEvaluation: () => void;
  onResetCase: () => void;
  onOpenCaseLibrary: () => void;
}

export const DocumentationModal: React.FC<DocumentationModalProps> = ({
  isOpen,
  onClose,
  clinicalCase,
  mode,
  lang,
  actions,
  documentation,
  onChangeDocumentation,
  evaluation,
  onSubmitEvaluation,
  onResetCase,
  onOpenCaseLibrary,
}) => {
  const [activeTab, setActiveTab] = useState<'chart' | 'log' | 'evaluation'>(
    evaluation ? 'evaluation' : 'chart'
  );

  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];
  const dt = t.documentation;
  const localizedCase = localizeCase(clinicalCase, lang);

  const updateField = (field: keyof StudentDocumentation, value: string) => {
    onChangeDocumentation({ ...documentation, [field]: value });
  };

  const handleAutoPopulateFromObservations = () => {
    const inspActions = actions.filter((a) => a.stage === 'inspection');
    const auscActions = actions.filter((a) => a.stage === 'auscultation');
    const percActions = actions.filter((a) => a.stage === 'percussion');
    const palpActions = actions.filter((a) => a.stage === 'palpation');

    onChangeDocumentation({
      ...documentation,
      contour:
        documentation.contour ||
        (inspActions.length > 0 ? localizedCase.inspectionFindings.contour : ''),
      symmetry:
        documentation.symmetry ||
        (inspActions.length > 0 ? localizedCase.inspectionFindings.symmetry : ''),
      skinObservations:
        documentation.skinObservations ||
        (inspActions.length > 0
          ? `${localizedCase.inspectionFindings.skinAndScars} ${localizedCase.inspectionFindings.umbilicus}`
          : ''),
      bowelSounds:
        documentation.bowelSounds ||
        (auscActions.length > 0
          ? auscActions.map((a) => `${a.zoneLabel}: ${a.findingText}`).slice(0, 2).join(' | ')
          : ''),
      vascularBruits:
        documentation.vascularBruits ||
        (auscActions.some((a) => a.tool === 'stethoscope_bell')
          ? auscActions
              .filter((a) => a.tool === 'stethoscope_bell')
              .map((a) => `${a.zoneLabel}: ${a.findingText}`)
              .join(' | ')
          : lang === 'ar'
          ? 'لا يوجد لغط وعائي مسموع'
          : 'No bruits auscultated'),
      percussionNote:
        documentation.percussionNote ||
        (percActions.length > 0
          ? percActions.map((a) => `${a.zoneLabel}: ${a.findingText}`).slice(0, 2).join(' | ')
          : ''),
      specialTests:
        documentation.specialTests ||
        (actions.some((a) =>
          [
            'LIVER_SPAN',
            'SHIFTING_DULLNESS',
            'FLUID_WAVE',
            'CVA_R',
            'CVA_L',
            'MURPHY',
            'MCBURNEY',
            'REBOUND',
          ].includes(a.zone)
        )
          ? actions
              .filter((a) =>
                [
                  'LIVER_SPAN',
                  'SHIFTING_DULLNESS',
                  'FLUID_WAVE',
                  'CVA_R',
                  'CVA_L',
                  'MURPHY',
                  'MCBURNEY',
                  'REBOUND',
                ].includes(a.zone)
              )
              .map((a) => `${a.zoneLabel}: ${a.findingText}`)
              .join(' | ')
          : lang === 'ar'
          ? 'لا توجد اختبارات خاصة مسجلة'
          : 'None performed'),
      palpationFindings:
        documentation.palpationFindings ||
        (palpActions.length > 0
          ? palpActions.map((a) => `${a.zoneLabel}: ${a.findingText}`).slice(0, 2).join(' | ')
          : ''),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clinical-chart-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 id="clinical-chart-title" className="text-lg font-semibold text-slate-900">
              {dt.title}
            </h2>
            <p className="text-xs text-slate-600 font-mono-tabular">
              {localizedCase.patientName} ({localizedCase.age} {t.caseLibrary.sex[localizedCase.sex]}) ·{' '}
              {mode === 'training' ? t.trainingMode : t.examinationMode} · {actions.length} {dt.recordedActions}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center p-1 bg-slate-200/80 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('chart')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'chart'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dt.tabs.chart}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('log')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'log'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dt.tabs.log} ({actions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('evaluation')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'evaluation'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dt.tabs.evaluation} {evaluation ? `(${evaluation.totalScore}/100)` : ''}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
              aria-label="Close documentation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'chart' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <p className="text-sm text-slate-600">{dt.chartIntro}</p>
                {mode === 'training' && actions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAutoPopulateFromObservations}
                    className="px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {dt.syncObserved}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.contourLabel}
                  </label>
                  <select
                    value={documentation.contour}
                    onChange={(e) => updateField('contour', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    <option value="">{dt.contourLabel}...</option>
                    {dt.contourOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.symmetryLabel}
                  </label>
                  <input
                    type="text"
                    value={documentation.symmetry}
                    onChange={(e) => updateField('symmetry', e.target.value)}
                    placeholder={dt.symmetryPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.skinLabel}
                  </label>
                  <input
                    type="text"
                    value={documentation.skinObservations}
                    onChange={(e) => updateField('skinObservations', e.target.value)}
                    placeholder={dt.skinPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.bowelLabel}
                  </label>
                  <select
                    value={documentation.bowelSounds}
                    onChange={(e) => updateField('bowelSounds', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    <option value="">{dt.bowelLabel}...</option>
                    {dt.bowelOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.vascularLabel}
                  </label>
                  <input
                    type="text"
                    value={documentation.vascularBruits}
                    onChange={(e) => updateField('vascularBruits', e.target.value)}
                    placeholder={dt.vascularPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.percussionLabel}
                  </label>
                  <input
                    type="text"
                    value={documentation.percussionNote}
                    onChange={(e) => updateField('percussionNote', e.target.value)}
                    placeholder={dt.percussionPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.specialTestsLabel}
                  </label>
                  <input
                    type="text"
                    value={documentation.specialTests}
                    onChange={(e) => updateField('specialTests', e.target.value)}
                    placeholder={dt.specialTestsPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.palpationLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={documentation.palpationFindings}
                    onChange={(e) => updateField('palpationFindings', e.target.value)}
                    placeholder={dt.palpationPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.conditionLabel}
                  </label>
                  <select
                    value={documentation.suspectedConditionId}
                    onChange={(e) => updateField('suspectedConditionId', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  >
                    <option value="">{dt.conditionSelectPlaceholder}</option>
                    {CLINICAL_CASES.map((c) => {
                      const lc = localizeCase(c, lang);
                      return (
                        <option key={c.id} value={c.id}>
                          {lc.title}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {dt.summaryNoteLabel}
                  </label>
                  <input
                    type="text"
                    value={documentation.clinicalImpressionNote}
                    onChange={(e) => updateField('clinicalImpressionNote', e.target.value)}
                    placeholder={dt.summaryNotePlaceholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'log' && (
            <div className="space-y-3">
              {actions.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">{dt.noActionsLog}</div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {actions.map((act, idx) => (
                    <div key={act.id} className="px-4 py-3 text-xs flex flex-col gap-1 bg-white">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {idx + 1}. {t.stages[act.stage].dualLabel} · {act.zoneLabel}
                        </span>
                        <span className="font-mono-tabular text-slate-500">
                          {t.tools[act.tool]?.label || act.tool}
                        </span>
                      </div>
                      <p className="text-slate-700">{act.findingText}</p>
                      {act.safetyAlert && (
                        <p className="text-rose-700 font-medium">{act.safetyAlert}</p>
                      )}
                      {act.sequenceWarning && (
                        <p className="text-amber-700 font-medium">{act.sequenceWarning}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'evaluation' && (
            <div className="space-y-6">
              {!evaluation ? (
                <div className="py-10 text-center space-y-3">
                  <ClipboardList className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="text-sm text-slate-600">{dt.emptyEvaluation}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('chart')}
                    className="px-4 py-2 text-xs font-semibold bg-sky-700 text-white rounded-lg hover:bg-sky-800 transition-colors cursor-pointer"
                  >
                    {dt.goToChart}
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-slate-500">
                        {dt.scoreSubtitle} · {localizedCase.title}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold font-mono-tabular text-slate-900">
                          {evaluation.totalScore}
                        </span>
                        <span className="text-base font-medium text-slate-500 font-mono-tabular">
                          / 100
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {evaluation.totalScore >= 85
                          ? dt.competentMsg
                          : evaluation.totalScore >= 65
                          ? dt.developingMsg
                          : dt.remediationMsg}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs font-mono-tabular">
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div className="text-slate-500 font-sans">{dt.rubric.sequence}</div>
                        <div className="text-sm font-semibold text-slate-900">{evaluation.sequenceScore}/20</div>
                      </div>
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div className="text-slate-500 font-sans">{dt.rubric.coverage}</div>
                        <div className="text-sm font-semibold text-slate-900">{evaluation.locationCoverageScore}/20</div>
                      </div>
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div className="text-slate-500 font-sans">{dt.rubric.technique}</div>
                        <div className="text-sm font-semibold text-slate-900">{evaluation.toolTechniqueScore}/20</div>
                      </div>
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div className="text-slate-500 font-sans">{dt.rubric.findings}</div>
                        <div className="text-sm font-semibold text-slate-900">{evaluation.findingsAccuracyScore}/20</div>
                      </div>
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div className="text-slate-500 font-sans">{dt.rubric.safety}</div>
                        <div className="text-sm font-semibold text-slate-900">{evaluation.clinicalSafetyScore}/10</div>
                      </div>
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div className="text-slate-500 font-sans">{dt.rubric.charting}</div>
                        <div className="text-sm font-semibold text-slate-900">{evaluation.documentationScore}/10</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {evaluation.strengths.length > 0 && (
                      <div className="p-4 border border-emerald-200 bg-emerald-50/50 rounded-xl space-y-2">
                        <h3 className="font-semibold text-emerald-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{dt.strengthsTitle}</span>
                        </h3>
                        <ul className="space-y-1.5 text-emerald-900 list-disc ps-4">
                          {evaluation.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(evaluation.mistakes.length > 0 || evaluation.missedSteps.length > 0) && (
                      <div className="p-4 border border-rose-200 bg-rose-50/50 rounded-xl space-y-2">
                        <h3 className="font-semibold text-rose-900 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600" />
                          <span>{dt.mistakesTitle}</span>
                        </h3>
                        <ul className="space-y-1.5 text-rose-900 list-disc ps-4">
                          {evaluation.mistakes.map((m, i) => (
                            <li key={`m-${i}`}>{m}</li>
                          ))}
                          {evaluation.missedSteps.map((ms, i) => (
                            <li key={`ms-${i}`}>{ms}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="p-4 border border-slate-200 rounded-xl space-y-2 text-xs">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-sky-700" />
                      <span>{dt.recommendationsTitle}</span>
                    </h3>
                    <ul className="space-y-1.5 text-slate-700 list-disc ps-4">
                      {evaluation.recommendations.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-sky-50/60 border border-sky-200 rounded-xl space-y-2.5 text-xs">
                    <h3 className="font-semibold text-sky-950">
                      {dt.clinicalSummaryTitle} · {localizedCase.title}
                    </h3>
                    <p className="text-slate-700 leading-relaxed">{localizedCase.clinicalSummary}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {localizedCase.expectedDocumentation.keyFindingsList.map((k, i) => (
                        <div key={i} className="bg-white border border-sky-100 rounded-lg px-3 py-2 text-slate-800">
                          {k}
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-sky-200/70 space-y-1">
                      <div className="font-semibold text-sky-900">{dt.pearlsTitle}</div>
                      {localizedCase.jarvisBatesPearls.map((p, i) => (
                        <p key={i} className="text-slate-700">
                          • {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetCase}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{dt.restartCase}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCaseLibrary();
              }}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {dt.switchCase}
            </button>
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                onSubmitEvaluation();
                setActiveTab('evaluation');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors cursor-pointer"
            >
              {activeTab === 'evaluation' && evaluation ? dt.reEvaluate : dt.submitEvaluate}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
