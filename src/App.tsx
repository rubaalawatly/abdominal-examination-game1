import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  ClipboardCheck,
  HeartPulse,
  Info,
  Languages,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { BottomExamDock } from './components/BottomExamDock';
import { CaseSelectorModal } from './components/CaseSelectorModal';
import { CameraPreset, ClinicalViewport3D } from './components/ClinicalViewport3D';
import { DocumentationModal } from './components/DocumentationModal';
import { ExamSidebar } from './components/ExamSidebar';
import { NurseSupervisorCard } from './components/NurseSupervisorCard';
import { SoundLibraryModal } from './components/SoundLibraryModal';
import {
  CLINICAL_CASES,
  NINE_REGION_METADATA,
  QUADRANT_METADATA,
  SPECIAL_SITE_METADATA,
  VASCULAR_METADATA,
} from './data/clinicalCases';
import { localizeCase } from './data/clinicalCasesAr';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  AnatomicalZoneId,
  ClinicalCase,
  EvaluationBreakdown,
  ExamActionRecord,
  ExamStage,
  ExamTool,
  GameMode,
  NineRegionId,
  OverlayGridMode,
  PatientReactionLevel,
  QuadrantId,
  SavedCaseProgress,
  StudentDocumentation,
  VascularSiteId,
} from './types/clinical';
import { evaluateExamination } from './utils/evaluationEngine';
import { medicalAudio } from './utils/medicalAudio';

const STORAGE_KEY = 'abdominal_exam_sim_progress_v1';
const LANG_STORAGE_KEY = 'abdominal_exam_sim_lang_v1';

const EMPTY_DOC: StudentDocumentation = {
  contour: '',
  symmetry: '',
  skinObservations: '',
  bowelSounds: '',
  vascularBruits: '',
  percussionNote: '',
  specialTests: '',
  palpationFindings: '',
  suspectedConditionId: '',
  clinicalImpressionNote: '',
};

const DEFAULT_TOOL_FOR_STAGE: Record<ExamStage, ExamTool> = {
  inspection: 'inspect_eye',
  auscultation: 'stethoscope_diaphragm',
  percussion: 'percuss_standard',
  palpation: 'palpate_light',
};

function resolveQuadrantFromZone(zone: AnatomicalZoneId | 'GENERAL'): QuadrantId | null {
  if (zone === 'GENERAL') return null;
  if (zone === 'RUQ' || zone === 'LUQ' || zone === 'RLQ' || zone === 'LLQ') return zone;
  if (zone in NINE_REGION_METADATA) {
    return NINE_REGION_METADATA[zone as NineRegionId].quadrant ?? null;
  }
  if (zone === 'MURPHY' || zone === 'LIVER_SPAN') return 'RUQ';
  if (zone === 'MCBURNEY' || zone === 'REBOUND') return 'RLQ';
  return null;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const [selectedCase, setSelectedCase] = useState<ClinicalCase>(CLINICAL_CASES[0]);
  const [mode, setMode] = useState<GameMode>('training');
  const [activeStage, setActiveStage] = useState<ExamStage>('inspection');
  const [activeTool, setActiveTool] = useState<ExamTool>('inspect_eye');
  const [overlayGrid, setOverlayGrid] = useState<OverlayGridMode>('quadrants');
  const [showOrgans, setShowOrgans] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('oblique');
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [actions, setActions] = useState<ExamActionRecord[]>([]);
  const [documentation, setDocumentation] = useState<StudentDocumentation>(EMPTY_DOC);
  const [evaluation, setEvaluation] = useState<EvaluationBreakdown | null>(null);

  const [hoveredZone, setHoveredZone] = useState<AnatomicalZoneId | null>(null);
  const [activeZone, setActiveZone] = useState<AnatomicalZoneId | null>(null);
  const [reactionLevel, setReactionLevel] = useState<PatientReactionLevel>('calm');
  const [patientSpeechBubble, setPatientSpeechBubble] = useState<string | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const reactionResetTimerRef = useRef<number | null>(null);

  const [caseLibraryOpen, setCaseLibraryOpen] = useState(false);
  const [chartModalOpen, setChartModalOpen] = useState(false);
  const [soundLibraryOpen, setSoundLibraryOpen] = useState(false);

  const [progressMap, setProgressMap] = useState<Record<string, SavedCaseProgress>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Apply RTL/LTR and language attributes cleanly without losing clinical state
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage quota errors
    }
  }, [lang]);

  // Subscribe to real HTML5 clinical audio playback state
  useEffect(() => {
    return medicalAudio.subscribe((state) => {
      setAudioPlaying(state.isPlaying);
    });
  }, []);

  // Cleanup timers & audio on unmount
  useEffect(() => {
    return () => {
      if (reactionResetTimerRef.current) window.clearTimeout(reactionResetTimerRef.current);
      medicalAudio.stopAll();
    };
  }, []);

  const t = TRANSLATIONS[lang];
  const localizedCase = useMemo(() => localizeCase(selectedCase, lang), [selectedCase, lang]);

  const resetCaseState = useCallback((nextCase: ClinicalCase, nextMode: GameMode) => {
    medicalAudio.stopAll();
    setSelectedCase(nextCase);
    setMode(nextMode);
    setActiveStage('inspection');
    setActiveTool('inspect_eye');
    setActions([]);
    setDocumentation(EMPTY_DOC);
    setEvaluation(null);
    setActiveZone(null);
    setReactionLevel(
      nextCase.visualProfile.baselineExpression === 'distressed' ? 'mild_discomfort' : 'calm'
    );
    setPatientSpeechBubble(null);
  }, []);

  const handleStageChange = useCallback((stage: ExamStage) => {
    medicalAudio.stopAll();
    setActiveStage(stage);
    setActiveTool(DEFAULT_TOOL_FOR_STAGE[stage]);
    setActiveZone(null);
  }, []);

  const handleChangeVolume = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      setVolume(clamped);
      medicalAudio.setVolume(clamped);
      if (clamped === 0 && !isMuted) {
        setIsMuted(true);
        medicalAudio.setMuted(true);
      } else if (clamped > 0 && isMuted) {
        setIsMuted(false);
        medicalAudio.setMuted(false);
      }
    },
    [isMuted]
  );

  const toggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    medicalAudio.setMuted(next);
  }, [isMuted]);

  const triggerReaction = useCallback(
    (level: PatientReactionLevel, voiceLine: string | null) => {
      if (reactionResetTimerRef.current) window.clearTimeout(reactionResetTimerRef.current);
      setReactionLevel(level);
      if (voiceLine) {
        setPatientSpeechBubble(voiceLine);
        medicalAudio.speakPatientLine(
          voiceLine,
          localizedCase.sex,
          level === 'moderate_pain' || level === 'severe_pain' ? 'pain' : 'calm',
          lang
        );
      }
      reactionResetTimerRef.current = window.setTimeout(() => {
        setReactionLevel(
          localizedCase.visualProfile.baselineExpression === 'distressed'
            ? 'mild_discomfort'
            : 'calm'
        );
        setPatientSpeechBubble(null);
      }, 4500);
    },
    [lang, localizedCase.sex, localizedCase.visualProfile.baselineExpression]
  );

  const computeSequenceWarning = useCallback(
    (stage: ExamStage): string | undefined => {
      const hasInspection = actions.some((a) => a.stage === 'inspection');
      const hasAuscultation = actions.some((a) => a.stage === 'auscultation');
      if (stage === 'auscultation' && !hasInspection) {
        return lang === 'ar'
          ? 'ملاحظة التسلسل: قم بإجراء المرحلة 1 (الفحص بالنظر) قبل التسمّع.'
          : 'Sequence Note: Perform Stage 1 (Inspection) before Auscultation.';
      }
      if ((stage === 'percussion' || stage === 'palpation') && !hasAuscultation) {
        return lang === 'ar'
          ? 'تحذير التسلسل: في فحص البطن، ابدأ دائماً بالتسمّع قبل القرع والجس حتى لا تتغير أصوات الأمعاء.'
          : 'Sequence Warning: In abdominal assessment, always Auscultate BEFORE Percussion and Palpation so bowel sounds are not altered.';
      }
      return undefined;
    },
    [actions, lang]
  );

  const handleInspectGeneral = useCallback(
    (tool: 'inspect_eye' | 'inspect_light') => {
      const f = localizedCase.inspectionFindings;
      const summary =
        tool === 'inspect_light'
          ? lang === 'ar'
            ? `الإضاءة المماسية: ${f.contour} ${f.pulsationsAndPeristalsis}`
            : `Tangential Lighting: ${f.contour} ${f.pulsationsAndPeristalsis}`
          : lang === 'ar'
          ? `الفحص بالنظر: ${f.contour} ${f.symmetry} ${f.skinAndScars} السرة: ${f.umbilicus}`
          : `Inspection: ${f.contour} ${f.symmetry} ${f.skinAndScars} Umbilicus: ${f.umbilicus}`;
      const record: ExamActionRecord = {
        id: `${Date.now()}-${Math.random()}`,
        timestamp: Date.now(),
        stage: 'inspection',
        tool,
        zone: 'GENERAL',
        zoneLabel:
          tool === 'inspect_light' ? t.tools.inspect_light.label : t.tools.inspect_eye.label,
        findingText: summary,
        isAbnormal: f.expectedAbnormalities.length > 0,
      };
      setActions((prev) => [...prev, record]);
    },
    [lang, localizedCase, t.tools.inspect_eye.label, t.tools.inspect_light.label]
  );

  const handleZoneInteract = useCallback(
    (zone: AnatomicalZoneId) => {
      setActiveZone(zone);
      const zoneLabel = t.zoneNames[zone] ?? zone;
      const qId = resolveQuadrantFromZone(zone);
      const sequenceWarning = computeSequenceWarning(activeStage);

      // STAGE 1: INSPECTION
      if (activeStage === 'inspection') {
        const f = localizedCase.inspectionFindings;
        const orgNote =
          zone in QUADRANT_METADATA
            ? QUADRANT_METADATA[zone as QuadrantId].organs
            : zone in NINE_REGION_METADATA
            ? NINE_REGION_METADATA[zone as NineRegionId].organs
            : '';
        const text =
          mode === 'training'
            ? `${f.contour} ${f.skinAndScars} ${f.umbilicus} ${f.pulsationsAndPeristalsis}${
                orgNote
                  ? lang === 'ar'
                    ? ` (التشريح العميق: ${orgNote})`
                    : ` (Underlying anatomy: ${orgNote})`
                  : ''
              }`
            : lang === 'ar'
            ? `تم تسجيل الملاحظة البصرية في ${zoneLabel}: ${f.contour} ${f.skinAndScars}`
            : `Visual observation recorded at ${zoneLabel}: ${f.contour} ${f.skinAndScars}`;

        setActions((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            timestamp: Date.now(),
            stage: 'inspection',
            tool: activeTool,
            zone,
            zoneLabel,
            findingText: text,
            isAbnormal: f.expectedAbnormalities.length > 0,
          },
        ]);
        return;
      }

      // STAGE 2: AUSCULTATION
      if (activeStage === 'auscultation') {
        // Vascular Bruit Site
        if (zone in VASCULAR_METADATA || activeTool === 'stethoscope_bell') {
          const vSite: VascularSiteId =
            zone in VASCULAR_METADATA
              ? (zone as VascularSiteId)
              : zone === 'EPIGASTRIC'
              ? 'AORTIC'
              : zone === 'RUQ' || zone === 'R_HYPOCHONDRIAC'
              ? 'R_RENAL'
              : zone === 'LUQ' || zone === 'L_HYPOCHONDRIAC'
              ? 'L_RENAL'
              : zone === 'RLQ' || zone === 'R_ILIAC'
              ? 'R_ILIAC_VASC'
              : 'L_ILIAC_VASC';

          const vInfo = localizedCase.vascularSounds[vSite];
          const vSiteLabel = t.zoneNames[vSite];
          const vAudio = medicalAudio.playVascularSiteAudio(vSite, vInfo.sound);

          const audioSourceTag = vAudio.hasBruit
            ? ` (${t.soundLibrary.simulatedLabel})`
            : '';

          const findingText =
            mode === 'training'
              ? `${vInfo.description}${audioSourceTag}`
              : lang === 'ar'
              ? `تم فحص ${vSiteLabel} بجرس السماعة — استمع لصوت الجرس بدقة.${audioSourceTag}`
              : `Auscultated ${vSiteLabel} with bell — listen closely for turbulent systolic/diastolic bruit.${audioSourceTag}`;

          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'auscultation',
              tool: 'stethoscope_bell',
              zone: vSite,
              zoneLabel: vSiteLabel,
              findingText,
              isAbnormal: vInfo.sound !== 'none',
              sequenceWarning,
              durationSec: 4,
            },
          ]);
          return;
        }

        // Bowel Sound Quadrant Auscultation
        const targetQ: QuadrantId = qId ?? 'RUQ';
        const qData = localizedCase.quadrants[targetQ];
        const audioRes = medicalAudio.playBowelSound(qData.bowelSound);

        const bowelSampleMap = {
          normal: t.soundLibrary.sounds.bowel_normal.name,
          hyperactive: t.soundLibrary.sounds.bowel_hyperactive.name,
          hypoactive: t.soundLibrary.sounds.bowel_hypoactive.name,
          absent: t.soundLibrary.sounds.bowel_absent.name,
        };

        const bowelAudioNote =
          audioRes.sourceType === 'authentic'
            ? ` (${t.soundLibrary.availableLabel})`
            : ` (${t.soundLibrary.simulatedLabel})`;

        const findingText =
          mode === 'training'
            ? `${bowelSampleMap[qData.bowelSound]}: ${qData.bowelSummary}${bowelAudioNote}`
            : lang === 'ar'
            ? `جاري تشغيل الصوت في ${zoneLabel} عبر غشاء السماعة${bowelAudioNote} — استمع لتحديد نمط أصوات الأمعاء.`
            : `Listening to ${zoneLabel} via stethoscope diaphragm${bowelAudioNote} — characterize bowel sound rate and pitch.`;

        setActions((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            timestamp: Date.now(),
            stage: 'auscultation',
            tool: 'stethoscope_diaphragm',
            zone,
            zoneLabel,
            findingText,
            isAbnormal: qData.bowelSound !== 'normal',
            sequenceWarning,
            durationSec: 5,
          },
        ]);
        return;
      }

      // STAGE 3: PERCUSSION
      if (activeStage === 'percussion') {
        const sp = localizedCase.specialTests;

        if (activeTool === 'percuss_liver_span' || zone === 'LIVER_SPAN') {
          medicalAudio.playPercussionAudio('dullness', 'LIVER_SPAN');
          const text =
            mode === 'training'
              ? sp.liverSpanFinding
              : lang === 'ar'
              ? `تم قرع الخط الناصف للترقوة الأيمن من الأسفل إلى الأعلى ومن الأعلى إلى الأسفل — الامتداد المقاس: ${sp.liverSpanCm} سم.`
              : `Percussed right midclavicular line from RLQ tympany upward and from lung resonance downward — measured span: ${sp.liverSpanCm} cm.`;
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'percussion',
              tool: 'percuss_liver_span',
              zone: 'LIVER_SPAN',
              zoneLabel: t.zoneNames.LIVER_SPAN,
              findingText: text,
              isAbnormal: sp.liverSpanCm > 12,
              sequenceWarning,
            },
          ]);
          return;
        }

        if (activeTool === 'percuss_shifting_dullness' || zone === 'SHIFTING_DULLNESS') {
          medicalAudio.playPercussionAudio(
            sp.shiftingDullness === 'positive' ? 'dullness' : 'tympany'
          );
          const text =
            mode === 'training'
              ? sp.shiftingDullnessFinding
              : lang === 'ar'
              ? `اختبار الأصمية المتنقلة: ${
                  sp.shiftingDullness === 'positive'
                    ? 'تحوّل حد الأصمية نحو الخاصرة السفلية عند إمالة المريض.'
                    : 'بقي حد الصوت ثابتاً دون تغير مع تغيير الوضعية.'
                }`
              : `Shifting dullness maneuver performed: border ${
                  sp.shiftingDullness === 'positive'
                    ? 'shifted to dependent flank upon lateral decubitus roll'
                    : 'remained unchanged on lateral positioning'
                }.`;
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'percussion',
              tool: 'percuss_shifting_dullness',
              zone: 'SHIFTING_DULLNESS',
              zoneLabel: t.zoneNames.SHIFTING_DULLNESS,
              findingText: text,
              isAbnormal: sp.shiftingDullness === 'positive',
              sequenceWarning,
            },
          ]);
          return;
        }

        if (activeTool === 'percuss_fluid_wave' || zone === 'FLUID_WAVE') {
          medicalAudio.playPercussionAudio(sp.fluidWave === 'positive' ? 'dullness' : 'tympany');
          const text =
            mode === 'training'
              ? sp.fluidWaveFinding
              : lang === 'ar'
              ? `اختبار موجة السوائل مع ضغط الحافة الزندية بالمنتصف: ${
                  sp.fluidWave === 'positive'
                    ? 'انتقلت نبضة موجة سائل محسوسة إلى الخاصرة المقابلة.'
                    : 'لم تُحس موجة سائل منقولة عبر البطن.'
                }`
              : `Fluid wave maneuver performed with midline ulnar compression: ${
                  sp.fluidWave === 'positive'
                    ? 'palpable fluid wave impulse transmitted across opposite flank'
                    : 'no transmitted fluid impulse felt'
                }.`;
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'percussion',
              tool: 'percuss_fluid_wave',
              zone: 'FLUID_WAVE',
              zoneLabel: t.zoneNames.FLUID_WAVE,
              findingText: text,
              isAbnormal: sp.fluidWave === 'positive',
              sequenceWarning,
            },
          ]);
          return;
        }

        if (activeTool === 'percuss_cva' || zone === 'CVA_R' || zone === 'CVA_L') {
          const isRight = zone !== 'CVA_L';
          const isPos = isRight ? sp.cvaRight === 'positive' : sp.cvaLeft === 'positive';
          medicalAudio.playPercussionAudio('dullness');
          if (isPos) triggerReaction('moderate_pain', t.patientVoiceLines.cvaPain);
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'percussion',
              tool: 'percuss_cva',
              zone: isRight ? 'CVA_R' : 'CVA_L',
              zoneLabel: isRight ? t.zoneNames.CVA_R : t.zoneNames.CVA_L,
              findingText: sp.cvaFinding,
              isAbnormal: isPos,
              sequenceWarning,
            },
          ]);
          return;
        }

        // Standard Quadrant / Regional Percussion (stomach, intestines, liver, spleen, hyperresonance)
        const targetQ: QuadrantId = qId ?? 'RUQ';
        const qData = localizedCase.quadrants[targetQ];
        medicalAudio.playPercussionAudio(qData.percussionSound, zone);

        if (qData.lightPalpationTenderness >= 2) {
          triggerReaction('mild_discomfort', t.patientVoiceLines.percussionTender);
        }

        const percMap = {
          tympany: t.soundLibrary.sounds.perc_tympany.name,
          dullness: t.soundLibrary.sounds.perc_dullness.name,
          hyperresonance: t.soundLibrary.sounds.perc_hyperresonance.name,
        };

        const text =
          mode === 'training'
            ? `${percMap[qData.percussionSound]} — ${qData.percussionSummary} (${t.soundLibrary.simulatedLabel})`
            : lang === 'ar'
            ? `تم سماع صوت القرع فوق ${zoneLabel} (${t.soundLibrary.simulatedLabel}) — استمع لحدة الرنين ومدته.`
            : `Percussion sound played for ${zoneLabel} (${t.soundLibrary.simulatedLabel}) — listen to resonance pitch & duration.`;

        setActions((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            timestamp: Date.now(),
            stage: 'percussion',
            tool: 'percuss_standard',
            zone,
            zoneLabel,
            findingText: text,
            isAbnormal: qData.percussionSound !== 'tympany',
            sequenceWarning,
          },
        ]);
        return;
      }

      // STAGE 4: PALPATION
      if (activeStage === 'palpation') {
        const sp = localizedCase.specialTests;
        let safetyAlert: string | undefined;

        const isDeepManeuver =
          activeTool === 'palpate_deep' ||
          activeTool === 'palpate_rebound' ||
          zone === 'REBOUND';

        if (localizedCase.safetyRules.avoidDeepPalpation && isDeepManeuver) {
          safetyAlert =
            localizedCase.safetyRules.avoidDeepPalpationReason ||
            (lang === 'ar'
              ? 'تنبيه سلامة: يُمنع إجراء الجس العميق في هذه الحالة السريرية.'
              : 'Safety Alert: Avoid deep palpation in this clinical presentation.');
          triggerReaction('severe_pain', t.patientVoiceLines.aaaDanger);
        }

        if (
          localizedCase.safetyRules.palpateTenderQuadrantLast &&
          qId === localizedCase.safetyRules.palpateTenderQuadrantLast
        ) {
          const priorOtherQuadrants = actions.some((a) => {
            const aq = resolveQuadrantFromZone(a.zone);
            return a.stage === 'palpation' && aq !== null && aq !== qId;
          });
          if (!priorOtherQuadrants && !safetyAlert) {
            safetyAlert =
              lang === 'ar'
                ? `تنبيه تقنية الفحص: يجب جس الأرباع غير المؤلمة أولاً قبل فحص الربع المؤلم (${qId}) لتفادي الدفاع العضلي.`
                : `Technique Alert: Palpate non-tender quadrants before examining the painful ${qId} to prevent involuntary guarding.`;
          }
        }

        if (activeTool === 'palpate_murphy' || zone === 'MURPHY') {
          const pos = sp.murphySign === 'positive';
          if (pos) {
            triggerReaction('severe_pain', t.patientVoiceLines.murphyPositive);
          } else {
            triggerReaction('calm', null);
          }
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'palpation',
              tool: 'palpate_murphy',
              zone: 'MURPHY',
              zoneLabel: t.zoneNames.MURPHY,
              findingText:
                mode === 'training'
                  ? sp.murphyFinding
                  : pos
                  ? lang === 'ar'
                    ? 'توقف المريض فجأة عن إكمال الشهيق مع تعبير ألم حاد تحت الحافة الضلعية اليمنى.'
                    : 'Patient experienced abrupt inspiratory arrest and grimaced sharply under right costal margin.'
                  : lang === 'ar'
                  ? 'أكمل المريض الشهيق العميق بسلاسة دون ألم أو توقف.'
                  : 'Patient completed deep inspiration smoothly without pain or arrest.',
              isAbnormal: pos,
              safetyAlert,
              sequenceWarning,
            },
          ]);
          return;
        }

        if (activeTool === 'palpate_mcburney' || zone === 'MCBURNEY') {
          const pos = sp.mcBurneySign === 'positive';
          if (pos) {
            triggerReaction('severe_pain', t.patientVoiceLines.mcBurneyPositive);
          }
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'palpation',
              tool: 'palpate_mcburney',
              zone: 'MCBURNEY',
              zoneLabel: t.zoneNames.MCBURNEY,
              findingText:
                mode === 'training'
                  ? sp.mcBurneyFinding
                  : pos
                  ? lang === 'ar'
                    ? 'إيلام حاد موضعي مع دفاع عضلي لاإرادي عند نقطة ماكبيرني.'
                    : 'Sharp localized tenderness and involuntary muscle guarding felt at McBurney’s point.'
                  : lang === 'ar'
                  ? 'لا يوجد إيلام موضعي أو دفاع عضلي عند نقطة ماكبيرني.'
                  : 'No focal tenderness or guarding at McBurney’s point.',
              isAbnormal: pos,
              safetyAlert,
              sequenceWarning,
            },
          ]);
          return;
        }

        if (activeTool === 'palpate_rebound' || zone === 'REBOUND') {
          const pos = sp.reboundTenderness === 'positive';
          if (pos) {
            triggerReaction('severe_pain', t.patientVoiceLines.reboundPositive);
          }
          setActions((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              timestamp: Date.now(),
              stage: 'palpation',
              tool: 'palpate_rebound',
              zone: 'REBOUND',
              zoneLabel: t.zoneNames.REBOUND,
              findingText:
                mode === 'training'
                  ? sp.reboundFinding
                  : pos
                  ? lang === 'ar'
                    ? 'صرخ المريض عند رفع اليد السريع، مما يثبت إيلاماً ارتدادياً حاداً.'
                    : 'Patient cried out on rapid hand withdrawal, demonstrating sharp rebound pain.'
                  : lang === 'ar'
                  ? 'لم يزدد الألم عند السحب السريع لليد.'
                  : 'No increase in pain upon rapid finger withdrawal.',
              isAbnormal: pos,
              safetyAlert,
              sequenceWarning,
            },
          ]);
          return;
        }

        // Standard Light or Deep Palpation
        const targetQ: QuadrantId = qId ?? 'RUQ';
        const qData = localizedCase.quadrants[targetQ];
        const isDeep = activeTool === 'palpate_deep';
        const tenderness = isDeep ? qData.deepPalpationTenderness : qData.lightPalpationTenderness;

        if (tenderness >= 3) {
          triggerReaction('severe_pain', qData.patientVoiceLine || t.patientVoiceLines.severeGeneric);
        } else if (tenderness === 2) {
          triggerReaction('moderate_pain', qData.patientVoiceLine || t.patientVoiceLines.moderateGeneric);
        } else if (tenderness === 1) {
          triggerReaction('mild_discomfort', qData.patientVoiceLine || t.patientVoiceLines.mildGeneric);
        } else {
          triggerReaction('calm', null);
        }

        const rawSensoryText =
          lang === 'ar'
            ? `${isDeep ? 'جس عميق' : 'جس سطحي'} في ${zoneLabel}: ${
                tenderness === 0
                  ? 'جدار بطني لين ومسترخٍ دون إيلام.'
                  : tenderness === 1
                  ? 'إيلام خفيف.'
                  : tenderness === 2
                  ? 'إيلام متوسط مع مقاومة عضلية.'
                  : 'إيلام شديد مع دفاع عضلي واضح.'
              }${qData.rigidity ? ' تم رصد صلابة لوحية.' : ''}${
                qData.massOrOrgan ? ` ملاحظة لمسية: ${qData.massOrOrgan}.` : ''
              }`
            : `${isDeep ? 'Deep' : 'Light'} palpation at ${zoneLabel}: ${
                tenderness === 0
                  ? 'Soft, relaxed wall, no tenderness.'
                  : tenderness === 1
                  ? 'Mild tenderness noted.'
                  : tenderness === 2
                  ? 'Moderate tenderness with muscle resistance.'
                  : 'Severe tenderness with marked guarding.'
              }${qData.rigidity ? ' Board-like rigidity felt.' : ''}${
                qData.massOrOrgan ? ` Tactile note: ${qData.massOrOrgan}.` : ''
              }`;

        setActions((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            timestamp: Date.now(),
            stage: 'palpation',
            tool: activeTool,
            zone,
            zoneLabel,
            findingText: mode === 'training' ? qData.palpationSummary : rawSensoryText,
            isAbnormal: tenderness > 0 || qData.rigidity || Boolean(qData.massOrOrgan),
            safetyAlert,
            sequenceWarning,
          },
        ]);
      }
    },
    [
      activeStage,
      activeTool,
      actions,
      computeSequenceWarning,
      lang,
      localizedCase,
      mode,
      t,
      triggerReaction,
    ]
  );

  const completedCounts = useMemo(() => {
    const ausc = new Set<QuadrantId>();
    const perc = new Set<QuadrantId>();
    const palp = new Set<QuadrantId>();
    let insp = false;

    for (const a of actions) {
      if (a.stage === 'inspection') insp = true;
      const q = resolveQuadrantFromZone(a.zone);
      if (!q) continue;
      if (a.stage === 'auscultation') ausc.add(q);
      if (a.stage === 'percussion') perc.add(q);
      if (a.stage === 'palpation') palp.add(q);
    }

    return {
      inspection: insp,
      auscultatedQuadrants: ausc.size,
      percussedQuadrants: perc.size,
      palpatedQuadrants: palp.size,
    };
  }, [actions]);

  const handleSubmitEvaluation = () => {
    const result = evaluateExamination(localizedCase, actions, documentation, lang);
    setEvaluation(result);

    setProgressMap((prev) => {
      const existing = prev[selectedCase.id];
      const updated: Record<string, SavedCaseProgress> = {
        ...prev,
        [selectedCase.id]: {
          caseId: selectedCase.id,
          bestScore: existing ? Math.max(existing.bestScore, result.totalScore) : result.totalScore,
          attempts: (existing?.attempts ?? 0) + 1,
          lastMode: mode,
          completedAt: Date.now(),
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      return updated;
    });
  };

  const lastAction = actions.length > 0 ? actions[actions.length - 1] : null;
  void SPECIAL_SITE_METADATA;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden">
      {/* Compact Clinical Top Header */}
      <header className="h-14 px-3 lg:px-5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 sm:gap-4 shrink-0 z-30 relative">
        {/* Start: Title + Compact Patient Summary */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex flex-col items-center justify-center gap-0.5 shrink-0" aria-label="جامعة الزيتونة الأردنية">
            <img
              src="https://www.zuj.edu.jo/HANDS/img/HANDS/ZUJ.png"
              alt="شعار جامعة الزيتونة الأردنية"
              className="w-8 h-8 object-contain"
            />
            <span className="text-[8px] leading-none font-semibold text-slate-600 whitespace-nowrap">
              جامعة الزيتونة الأردنية
            </span>
          </div>
          <div className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display">
            {t.appTitle}
          </div>

          <span className="hidden sm:inline-block h-4 w-px bg-slate-200 shrink-0" aria-hidden="true" />

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 min-w-0">
            <span className="font-mono-tabular font-semibold text-slate-900 shrink-0">
              {t.caseLibrary.casePrefix} {String(localizedCase.caseNumber).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-800 truncate max-w-[160px]">
              {localizedCase.patientName}, {localizedCase.age} {t.caseLibrary.sex[localizedCase.sex]}
            </span>
            <span aria-hidden="true" className="hidden 2xl:inline">·</span>
            <span className="hidden 2xl:inline-flex items-center gap-1 font-mono-tabular shrink-0">
              <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
              {localizedCase.vitals.hr} bpm · {localizedCase.vitals.bp.replace(' mmHg', '')} ·{' '}
              {localizedCase.vitals.tempC}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              historyOpen
                ? 'bg-sky-50 text-sky-800 border-sky-300'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.patientHistoryBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setCaseLibraryOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-md hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.casesBtn}</span>
          </button>

          {/* Compact Nursing Supervisor ID Card directly beside patient info on desktop */}
          <div className="hidden lg:inline-flex shrink-0">
            <NurseSupervisorCard />
          </div>
        </div>

        {/* End: Language Toggle + Sound Library + Chart CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200/80"
            role="group"
            aria-label="Language switcher"
          >
            <Languages className="w-3.5 h-3.5 text-slate-500 mx-1 hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-sky-700 text-white' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('ar')}
              className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'ar' ? 'bg-sky-700 text-white' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              العربية
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSoundLibraryOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            <AudioLines className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{t.soundLibraryBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setChartModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span className="hidden sm:inline">{t.chartAndEvaluate}</span>
          </button>
        </div>

        {/* Clean Toggleable Patient History Popover */}
        {historyOpen && (
          <div className="absolute top-14 start-3 sm:start-6 z-40 w-[min(92vw,420px)] bg-white border border-slate-200 rounded-xl shadow-xl p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs text-slate-500 font-mono-tabular">
                  {t.caseLibrary.casePrefix} {String(localizedCase.caseNumber).padStart(2, '0')} ·{' '}
                  {mode === 'training' ? t.trainingMode : t.examinationMode}
                </div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {localizedCase.patientName}, {localizedCase.age}{' '}
                  {t.caseLibrary.sex[localizedCase.sex]}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                aria-label="Close history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-600">
              <span className="inline-flex items-center gap-1">
                <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                {localizedCase.vitals.hr} bpm
              </span>
              <span aria-hidden="true">·</span>
              <span>BP {localizedCase.vitals.bp}</span>
              <span aria-hidden="true">·</span>
              <span>{localizedCase.vitals.tempC}</span>
            </div>
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <p>
                <strong className="text-slate-900">{t.chiefComplaintLabel}</strong>{' '}
                {localizedCase.chiefComplaint}
              </p>
              <p className="text-slate-600">{localizedCase.clinicalHistory}</p>
            </div>
          </div>
        )}
      </header>

      {/* Compact Patient + Supervising Nurse ID Strip on smaller screens (< lg) so it stays beside patient info without overlapping the 3D patient */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 shrink-0">
        <div className="text-xs text-slate-700 truncate min-w-0">
          <span className="font-mono-tabular font-semibold text-slate-900">
            {t.caseLibrary.casePrefix} {String(localizedCase.caseNumber).padStart(2, '0')}
          </span>
          <span aria-hidden="true"> · </span>
          <span className="font-medium">
            {localizedCase.patientName}, {localizedCase.age} {t.caseLibrary.sex[localizedCase.sex]}
          </span>
        </div>
        <NurseSupervisorCard compact />
      </div>

      {/* Main Workspace: Collapsible Left Sidebar + Centered 3D Patient Viewport */}
      <div className="flex-1 flex overflow-hidden relative">
        <ExamSidebar
          isCollapsed={sidebarCollapsed}
          onCollapse={() => setSidebarCollapsed(true)}
          lang={lang}
          mode={mode}
          onChangeMode={(nextMode) => resetCaseState(selectedCase, nextMode)}
          clinicalCase={localizedCase}
          activeStage={activeStage}
          onSelectStage={handleStageChange}
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          onInspectGeneral={handleInspectGeneral}
          overlayGrid={overlayGrid}
          onChangeGrid={setOverlayGrid}
          showOrgans={showOrgans}
          onToggleOrgans={() => setShowOrgans((v) => !v)}
          cameraPreset={cameraPreset}
          onChangeCameraPreset={setCameraPreset}
          hoveredZone={hoveredZone}
          lastAction={lastAction}
          completedCounts={completedCounts}
          volume={volume}
          isMuted={isMuted}
          onChangeVolume={handleChangeVolume}
          onToggleMute={toggleMute}
          onOpenSoundLibrary={() => setSoundLibraryOpen(true)}
        />

        {/* Center 3D Clinical Viewport (~70–80%+ of desktop screen, full mobile screen) */}
        <main className="flex-1 relative h-full overflow-hidden">
          <ClinicalViewport3D
            clinicalCase={localizedCase}
            activeStage={activeStage}
            activeTool={activeTool}
            overlayGrid={overlayGrid}
            showOrgans={showOrgans}
            lang={lang}
            cameraPreset={cameraPreset}
            reactionLevel={reactionLevel}
            activeZone={activeZone}
            isListening={audioPlaying}
            onZoneInteract={handleZoneInteract}
            onZoneHover={setHoveredZone}
          />

          {/* Reopen Left Sidebar Button when collapsed on desktop */}
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="hidden md:inline-flex items-center gap-1.5 absolute top-3 start-3 z-20 px-3 py-2 bg-white border border-slate-200 rounded-lg shadow-md text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4 text-sky-700 rtl:rotate-180" />
              <span>{t.expandSidebar}</span>
            </button>
          )}

          {/* Subtle Hover Zone Indicator (only appears when pointing over an anatomical zone) */}
          {hoveredZone && (
            <div className="pointer-events-none hidden md:block absolute bottom-3 start-3 z-20 px-3 py-1.5 bg-white/95 border border-slate-200 rounded-lg shadow-sm text-xs font-medium text-slate-800">
              {t.zoneNames[hoveredZone]}
            </div>
          )}

          {/* Transient Patient Voice Response Callout */}
          {patientSpeechBubble && (
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-md px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-xl shadow-lg border border-slate-700 text-center">
              “{patientSpeechBubble}”
            </div>
          )}

          {/* Quiet Educational Simulation Disclaimer Footer Note */}
          <div className="pointer-events-none hidden lg:block absolute bottom-2 end-3 z-10 text-[11px] text-slate-600/80">
            {t.disclaimerShort}
          </div>

          {/* Mobile-Only Compact Collapsible Drawer */}
          <BottomExamDock
            isCollapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((v) => !v)}
            activeStage={activeStage}
            onSelectStage={handleStageChange}
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            onInspectGeneral={handleInspectGeneral}
            mode={mode}
            onChangeMode={(nextMode) => resetCaseState(selectedCase, nextMode)}
            lang={lang}
            overlayGrid={overlayGrid}
            onChangeGrid={setOverlayGrid}
            showOrgans={showOrgans}
            onToggleOrgans={() => setShowOrgans((v) => !v)}
            cameraPreset={cameraPreset}
            onChangeCameraPreset={setCameraPreset}
            lastAction={lastAction}
            volume={volume}
            isMuted={isMuted}
            onChangeVolume={handleChangeVolume}
            onToggleMute={toggleMute}
            onOpenSoundLibrary={() => setSoundLibraryOpen(true)}
          />
        </main>
      </div>

      {/* Modals */}
      <CaseSelectorModal
        isOpen={caseLibraryOpen}
        currentCaseId={selectedCase.id}
        currentMode={mode}
        lang={lang}
        progressMap={progressMap}
        onSelectCase={resetCaseState}
        onChangeMode={(nextMode) => resetCaseState(selectedCase, nextMode)}
        onClose={() => setCaseLibraryOpen(false)}
      />

      <SoundLibraryModal
        isOpen={soundLibraryOpen}
        onClose={() => setSoundLibraryOpen(false)}
        lang={lang}
        volume={volume}
        isMuted={isMuted}
        onChangeVolume={handleChangeVolume}
        onToggleMute={toggleMute}
      />

      <DocumentationModal
        isOpen={chartModalOpen}
        onClose={() => setChartModalOpen(false)}
        clinicalCase={localizedCase}
        mode={mode}
        lang={lang}
        actions={actions}
        documentation={documentation}
        onChangeDocumentation={setDocumentation}
        evaluation={evaluation}
        onSubmitEvaluation={handleSubmitEvaluation}
        onResetCase={() => {
          resetCaseState(selectedCase, mode);
          setChartModalOpen(false);
        }}
        onOpenCaseLibrary={() => setCaseLibraryOpen(true)}
      />
    </div>
  );
}
