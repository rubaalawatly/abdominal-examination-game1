import {
  AnatomicalZoneId,
  ExamStage,
  ExamTool,
  QuadrantId,
} from '../types/clinical';

export type Language = 'en' | 'ar';

export interface BilingualStrings {
  appTitle: string;
  stages: Record<ExamStage, { num: string; label: string; dualLabel: string; dockTitle: string }>;
  chartAndEvaluate: string;
  casesBtn: string;
  trainingMode: string;
  examinationMode: string;
  switchToExam: string;
  switchToTraining: string;
  hideHistory: string;
  showHistory: string;
  chiefComplaintLabel: string;
  fourQuadrants: string;
  nineRegions: string;
  cleanView: string;
  anatomyOverlay: string;
  anatomyOn: string;
  anatomyOff: string;
  cameraPresets: {
    oblique: string;
    top: string;
    tangential: string;
    patient_face: string;
  };
  soundLibraryBtn: string;
  volumeLabel: string;
  mute: string;
  unmute: string;
  replaySound: string;
  stopSound: string;
  hideControls: string;
  showControls: string;
  clickToExamine: string;
  targetPrefix: string;
  techniqueGuidePrefix: string;
  listeningBanner: string;
  disclaimerShort: string;
  disclaimerFull: string;
  patientVoiceLines: {
    cvaPain: string;
    aaaDanger: string;
    murphyPositive: string;
    mcBurneyPositive: string;
    reboundPositive: string;
    severeGeneric: string;
    moderateGeneric: string;
    mildGeneric: string;
    percussionTender: string;
  };
  tools: Record<ExamTool, { label: string; hint: string }>;
  caseLibrary: {
    title: string;
    subtitle: string;
    trainingDesc: string;
    examDesc: string;
    bestScore: string;
    activeCase: string;
    loadCase: string;
    difficulty: Record<'Foundational' | 'Intermediate' | 'Critical', string>;
    sex: Record<'Female' | 'Male', string>;
    casePrefix: string;
  };
  collapseSidebar: string;
  expandSidebar: string;
  stageToolsTitle: string;
  viewControlsTitle: string;
  audioPlayerTitle: string;
  latestFindingTitle: string;
  patientHistoryBtn: string;
  soundLibrary: {
    title: string;
    subtitle: string;
    bowelGroup: string;
    vascularGroup: string;
    percussionGroup: string;
    percussionAreasGroup: string;
    play: string;
    pause: string;
    resume: string;
    replay: string;
    stop: string;
    playing: string;
    paused: string;
    availableLabel: string;
    simulatedLabel: string;
    unavailableLabel: string;
    unavailableRecordingNotice: string;
    simulatedNotice: string;
    absentSilenceNotice: string;
    sourceLabel: string;
    noTrackSelected: string;
    sounds: {
      bowel_normal: { name: string; desc: string };
      bowel_hyperactive: { name: string; desc: string };
      bowel_hypoactive: { name: string; desc: string };
      bowel_absent: { name: string; desc: string };
      vasc_aortic: { name: string; desc: string };
      vasc_renal: { name: string; desc: string };
      vasc_iliac: { name: string; desc: string };
      vasc_femoral: { name: string; desc: string };
      vasc_reference_arterial: { name: string; desc: string };
      perc_tympany: { name: string; desc: string };
      perc_dullness: { name: string; desc: string };
      perc_hyperresonance: { name: string; desc: string };
      perc_stomach: { name: string; desc: string };
      perc_intestines: { name: string; desc: string };
      perc_liver: { name: string; desc: string };
      perc_spleen: { name: string; desc: string };
    };
  };
  documentation: {
    title: string;
    tabs: { chart: string; log: string; evaluation: string };
    chartIntro: string;
    syncObserved: string;
    contourLabel: string;
    contourOptions: string[];
    symmetryLabel: string;
    symmetryPlaceholder: string;
    skinLabel: string;
    skinPlaceholder: string;
    bowelLabel: string;
    bowelOptions: string[];
    vascularLabel: string;
    vascularPlaceholder: string;
    percussionLabel: string;
    percussionPlaceholder: string;
    specialTestsLabel: string;
    specialTestsPlaceholder: string;
    palpationLabel: string;
    palpationPlaceholder: string;
    conditionLabel: string;
    conditionSelectPlaceholder: string;
    summaryNoteLabel: string;
    summaryNotePlaceholder: string;
    noActionsLog: string;
    emptyEvaluation: string;
    goToChart: string;
    scoreSubtitle: string;
    competentMsg: string;
    developingMsg: string;
    remediationMsg: string;
    rubric: {
      sequence: string;
      coverage: string;
      technique: string;
      findings: string;
      safety: string;
      charting: string;
    };
    strengthsTitle: string;
    mistakesTitle: string;
    recommendationsTitle: string;
    clinicalSummaryTitle: string;
    pearlsTitle: string;
    restartCase: string;
    switchCase: string;
    submitEvaluate: string;
    reEvaluate: string;
    recordedActions: string;
  };
  zoneNames: Record<AnatomicalZoneId | 'GENERAL', string>;
  quadrantNames: Record<QuadrantId, string>;
}

export const TRANSLATIONS: Record<Language, BilingualStrings> = {
  en: {
    appTitle: 'Abdominal Exam Simulator',
    stages: {
      inspection: { num: '1', label: 'Inspection', dualLabel: 'Inspection – الفحص بالنظر', dockTitle: 'Stage 1 · Inspection (الفحص بالنظر)' },
      auscultation: { num: '2', label: 'Auscultation', dualLabel: 'Auscultation – التسمّع', dockTitle: 'Stage 2 · Auscultation (التسمّع)' },
      percussion: { num: '3', label: 'Percussion', dualLabel: 'Percussion – القرع', dockTitle: 'Stage 3 · Percussion (القرع)' },
      palpation: { num: '4', label: 'Palpation', dualLabel: 'Palpation – الجس', dockTitle: 'Stage 4 · Palpation (الجس)' },
    },
    chartAndEvaluate: 'Chart & Evaluate',
    casesBtn: 'Cases (12)',
    trainingMode: 'Training',
    examinationMode: 'Examination',
    switchToExam: 'Switch to Exam Mode',
    switchToTraining: 'Switch to Training Mode',
    hideHistory: 'Hide History',
    showHistory: 'Show Patient History',
    chiefComplaintLabel: 'CC:',
    fourQuadrants: '4 Quadrants',
    nineRegions: '9 Regions',
    cleanView: 'Clean',
    anatomyOverlay: 'Organs',
    anatomyOn: 'Organs Visible',
    anatomyOff: 'Skin Only',
    cameraPresets: {
      oblique: 'Bedside',
      top: 'Top-Down',
      tangential: 'Tangential',
      patient_face: 'Face',
    },
    soundLibraryBtn: 'Medical Sounds',
    volumeLabel: 'Volume',
    mute: 'Mute',
    unmute: 'Unmute',
    replaySound: 'Replay Sound',
    stopSound: 'Stop',
    hideControls: 'Hide Controls',
    showControls: 'Show Exam Controls',
    clickToExamine: 'Click abdomen or 3D landmark to examine',
    targetPrefix: 'Target:',
    techniqueGuidePrefix: 'Technique Guide:',
    listeningBanner: 'Auscultating abdomen — listen to the live audio cycle before moving on',
    disclaimerShort: 'Educational simulation (Jarvis & Bates) · Does not replace clinical training',
    disclaimerFull: 'Educational simulation only — does not replace supervised clinical training or professional judgment.',
    patientVoiceLines: {
      cvaPain: 'Ow, that hurts right in my lower back!',
      aaaDanger: 'Stop! That feels dangerously painful in the middle!',
      murphyPositive: 'Ah! I cannot finish taking a deep breath—it catches sharply!',
      mcBurneyPositive: 'Ow!! Right there! That is the sharpest spot!',
      reboundPositive: 'Ouch!! Letting go hurt even worse than pressing down!',
      severeGeneric: 'Ouch! Please stop, that really hurts!',
      moderateGeneric: 'That area feels quite tender.',
      mildGeneric: 'Just slightly uncomfortable there.',
      percussionTender: 'Even tapping right there feels sore.',
    },
    tools: {
      inspect_eye: {
        label: 'Direct Visual Inspection',
        hint: 'Assess contour, symmetry, skin integrity, scars, striae, and umbilicus.',
      },
      inspect_light: {
        label: 'Tangential Lighting',
        hint: 'Cast oblique side lighting across the abdomen to reveal subtle bulges, pulsations, or peristalsis.',
      },
      stethoscope_diaphragm: {
        label: 'Diaphragm (Bowel Sounds)',
        hint: 'Click all 4 quadrants. Audio plays automatically—listen fully before labeling sounds absent.',
      },
      stethoscope_bell: {
        label: 'Bell (Vascular Bruits)',
        hint: 'Click red/amber vascular landmarks (aorta, renal, iliac, femoral) to auscultate for bruits.',
      },
      percuss_standard: {
        label: 'Quadrant Percussion',
        hint: 'Percuss all 4 quadrants to hear tympany, dullness, or hyperresonance.',
      },
      percuss_liver_span: {
        label: 'Liver Span (Right MCL)',
        hint: 'Click the RUQ Liver Span landmark to measure vertical liver span (normal 6–12 cm).',
      },
      percuss_shifting_dullness: {
        label: 'Shifting Dullness',
        hint: 'Click the right flank landmark to test whether flank dullness shifts with lateral positioning.',
      },
      percuss_fluid_wave: {
        label: 'Fluid Wave Test',
        hint: 'Click the left flank landmark to check for transmitted fluid impulse across the abdomen.',
      },
      percuss_cva: {
        label: 'CVA Tenderness',
        hint: 'Click posterior right or left flank CVA markers to assess for renal angle tenderness.',
      },
      palpate_light: {
        label: 'Light Palpation (1–2 cm)',
        hint: 'Begin with gentle light palpation across all 4 quadrants, saving painful areas for last.',
      },
      palpate_deep: {
        label: 'Deep Palpation (4–5 cm)',
        hint: 'Assess deep masses, organ borders, or guarding. Contraindicated over suspected AAA.',
      },
      palpate_murphy: {
        label: "Murphy's Sign",
        hint: 'Click RUQ subcostal marker while patient inhales deeply to test for gallbladder inflammation.',
      },
      palpate_mcburney: {
        label: "McBurney's Point",
        hint: 'Click RLQ McBurney marker (1/3 distance from right ASIS to umbilicus).',
      },
      palpate_rebound: {
        label: 'Rebound (Blumberg)',
        hint: 'Click RLQ Rebound marker to test peritoneal irritation via slow compression and rapid release.',
      },
    },
    caseLibrary: {
      title: 'Clinical Simulation Case Library',
      subtitle: 'Select a patient scenario and simulation mode. Based on Jarvis & Bates abdominal assessment standards.',
      trainingDesc: 'Step-by-step clinical coaching, immediate technique feedback, and instant finding explanations.',
      examDesc: 'Independent clinical performance without coaching prompts. Findings are evaluated upon submission.',
      bestScore: 'Best',
      activeCase: 'Active Case',
      loadCase: 'Load Case',
      difficulty: { Foundational: 'Foundational', Intermediate: 'Intermediate', Critical: 'Critical' },
      sex: { Female: 'Female', Male: 'Male' },
      casePrefix: 'Case',
    },
    collapseSidebar: 'Hide Panel',
    expandSidebar: 'Exam Panel',
    stageToolsTitle: 'Stage Tools & Technique',
    viewControlsTitle: 'Patient View & Anatomy',
    audioPlayerTitle: 'Clinical Audio Player',
    latestFindingTitle: 'Latest Observation',
    patientHistoryBtn: 'History',
    soundLibrary: {
      title: 'Clinical Auscultation & Percussion Sound Library',
      subtitle: 'All bowel, vascular, and abdominal percussion sounds are playable with full player controls. Authentic open-licensed clinical recordings are labeled as Authentic Recording; acoustic models where real recordings could not be obtained are explicitly labeled as Simulated Sound.',
      bowelGroup: 'Bowel Sounds (Stethoscope Diaphragm)',
      vascularGroup: 'Vascular Bruits (Stethoscope Bell)',
      percussionGroup: 'Core Abdominal Percussion Notes',
      percussionAreasGroup: 'Abdominal Area Percussion (Stomach, Intestines, Liver, Spleen)',
      play: 'Play',
      pause: 'Pause',
      resume: 'Resume',
      replay: 'Replay',
      stop: 'Stop',
      playing: 'Playing',
      paused: 'Paused',
      availableLabel: 'Authentic Recording',
      simulatedLabel: 'Simulated Sound',
      unavailableLabel: 'Recording Unavailable',
      unavailableRecordingNotice: 'Authentic clinical recording unavailable in open-licensed repositories.',
      simulatedNotice: 'Simulated educational acoustic model — not an authentic clinical recording.',
      absentSilenceNotice: 'Simulated skin-contact silence floor: clinically defined by complete absence of peristalsis (not an authentic clinical recording).',
      sourceLabel: 'Source',
      noTrackSelected: 'Select Play on any sound below or examine the patient with the stethoscope or percussion tool.',
      sounds: {
        bowel_normal: { name: 'Normal Bowel Sounds', desc: 'Authentic physiological abdominal borborygmi: irregular gurgles and clicks (5–30/min).' },
        bowel_hyperactive: { name: 'Hyperactive Bowel Sounds', desc: 'Authentic clinical recording of high-pitched tinkling bowel rushes in small bowel obstruction.' },
        bowel_hypoactive: { name: 'Hypoactive Bowel Sounds', desc: 'Sparse, soft, low-pitched gurgles separated by long quiet pauses (<5/min).' },
        bowel_absent: { name: 'Absent Bowel Sounds', desc: 'Complete absence of peristaltic bowel sounds (low-level stethoscope skin-contact warmth only).' },
        vasc_aortic: { name: 'Aortic Bruit', desc: 'Low-pitched harsh turbulent systolic whoosh heard at midline epigastrium.' },
        vasc_renal: { name: 'Renal Artery Bruit', desc: 'Higher-pitched lateralized systolic-to-early-diastolic vascular whoosh above umbilicus.' },
        vasc_iliac: { name: 'Iliac Artery Bruit', desc: 'Systolic turbulent swoosh over lower quadrant iliac vessel course.' },
        vasc_femoral: { name: 'Femoral Artery Bruit', desc: 'Brisk inguinal systolic arterial bruit synchronized with arterial pulse.' },
        vasc_reference_arterial: { name: 'Arterial Stenosis Bruit (Clinical Reference)', desc: 'Authentic stethoscope recording of 70% carotid artery stenosis demonstrating turbulent arterial bruit sound quality.' },
        perc_tympany: { name: 'Normal Tympany', desc: 'Clear, drum-like musical hollow resonance heard over air-filled bowel.' },
        perc_dullness: { name: 'Dullness', desc: 'Short, flat, muted thud heard over solid organs or fluid (liver, ascites, full bladder).' },
        perc_hyperresonance: { name: 'Hyperresonance', desc: 'Louder, deeper booming resonance heard over trapped gaseous distension.' },
        perc_stomach: { name: 'Stomach Area (Gastric Bubble)', desc: 'Brighter, higher-pitched musical tympany heard over Traube’s space in the LUQ.' },
        perc_intestines: { name: 'Intestines Area (Bowel Loops)', desc: 'Mid-pitched hollow tympanic resonance across air-filled small and large bowel loops.' },
        perc_liver: { name: 'Liver Area (RUQ / Right MCL)', desc: 'Transition from adjacent resonance into short, flat hepatic dullness at the liver border.' },
        perc_spleen: { name: 'Spleen Area (Left 9th–11th ICS)', desc: 'Localized muted splenic dullness adjacent to gastric tympany along left midaxillary line.' },
      },
    },
    documentation: {
      title: 'Clinical Documentation & Evaluation',
      tabs: { chart: 'Nursing Chart', log: 'Action Log', evaluation: 'Evaluation' },
      chartIntro: 'Record your objective physical assessment findings and select your primary clinical interpretation before submitting for grading.',
      syncObserved: 'Sync Observed Findings',
      contourLabel: 'Abdominal Contour',
      contourOptions: [
        'Flat, non-distended',
        'Rounded / mild fullness',
        'Symmetric dome-shaped distension',
        'Protuberant with bulging flanks',
        'Asymmetric RUQ subcostal fullness',
        'Asymmetric LUQ subcostal fullness',
        'Smooth midline suprapubic bulge',
        'Localized umbilical protrusion',
        'Visible pulsatile epigastric prominence',
      ],
      symmetryLabel: 'Symmetry & Respiratory Movement',
      symmetryPlaceholder: 'e.g., Bilaterally symmetric, splinting, RUQ fullness...',
      skinLabel: 'Skin, Scars, Striae, Umbilicus, Pulsations & Peristalsis',
      skinPlaceholder: 'e.g., Inverted umbilicus, midline scar, caput medusae, visible peristalsis...',
      bowelLabel: 'Bowel Sounds (Auscultation)',
      bowelOptions: [
        'Normal (normoactive x4 quadrants)',
        'Hyperactive (high-pitched tinkling/rushing)',
        'Hypoactive (diminished/infrequent)',
        'Absent (confirmed over full listening period)',
      ],
      vascularLabel: 'Vascular Sounds (Bruits)',
      vascularPlaceholder: 'e.g., No bruits heard / harsh aortic bruit...',
      percussionLabel: 'Percussion Findings & Liver Span',
      percussionPlaceholder: 'e.g., Tympany, flank dullness, hyperresonance, 16.5 cm liver span...',
      specialTestsLabel: 'Special Tests (Shifting Dullness, Fluid Wave, CVA, Murphy, McBurney, Rebound)',
      specialTestsPlaceholder: "e.g., Positive Murphy's sign / Positive shifting dullness...",
      palpationLabel: 'Palpation Findings (Light/Deep Tenderness, Guarding, Rigidity, Masses)',
      palpationPlaceholder: 'Document tenderness location, guarding, rigidity, palpable organ edges, or contraindications...',
      conditionLabel: 'Primary Clinical Identification',
      conditionSelectPlaceholder: 'Select identified clinical condition...',
      summaryNoteLabel: 'Clinical Summary & Nursing Next Steps',
      summaryNotePlaceholder: 'Brief clinical rationale & escalation/monitoring plan...',
      noActionsLog: 'No examination maneuvers recorded yet. Return to the 3D patient viewport and inspect, auscultate, percuss, and palpate.',
      emptyEvaluation: 'Complete your physical examination and nursing chart, then submit for your 100-point clinical evaluation.',
      goToChart: 'Go to Nursing Chart',
      scoreSubtitle: 'Performance Evaluation',
      competentMsg: 'Competent Clinical Execution — strong sequence, coverage, and safety adherence.',
      developingMsg: 'Developing Competency — review missed landmarks and documentation precision.',
      remediationMsg: 'Needs Guided Remediation — review Jarvis & Bates sequence and safety guidelines.',
      rubric: {
        sequence: 'Sequence',
        coverage: 'Coverage',
        technique: 'Technique',
        findings: 'Findings',
        safety: 'Safety',
        charting: 'Charting',
      },
      strengthsTitle: 'Clinical Strengths',
      mistakesTitle: 'Mistakes & Missed Steps',
      recommendationsTitle: 'Recommendations for Improvement',
      clinicalSummaryTitle: 'Case Clinical Summary',
      pearlsTitle: 'Jarvis & Bates Clinical Pearls:',
      restartCase: 'Restart Case',
      switchCase: 'Switch Patient Case',
      submitEvaluate: 'Submit & Evaluate Performance',
      reEvaluate: 'Re-Evaluate Updated Chart',
      recordedActions: 'recorded actions',
    },
    zoneNames: {
      GENERAL: 'General Abdomen',
      RUQ: 'Right Upper Quadrant (RUQ)',
      LUQ: 'Left Upper Quadrant (LUQ)',
      RLQ: 'Right Lower Quadrant (RLQ)',
      LLQ: 'Left Lower Quadrant (LLQ)',
      R_HYPOCHONDRIAC: 'Right Hypochondriac Region',
      EPIGASTRIC: 'Epigastric Region',
      L_HYPOCHONDRIAC: 'Left Hypochondriac Region',
      R_LUMBAR: 'Right Lumbar (Flank) Region',
      UMBILICAL: 'Umbilical Region',
      L_LUMBAR: 'Left Lumbar (Flank) Region',
      R_ILIAC: 'Right Iliac (Inguinal) Region',
      HYPOGASTRIC: 'Hypogastric (Suprapubic) Region',
      L_ILIAC: 'Left Iliac (Inguinal) Region',
      AORTIC: 'Abdominal Aorta',
      R_RENAL: 'Right Renal Artery',
      L_RENAL: 'Left Renal Artery',
      R_ILIAC_VASC: 'Right Iliac Artery',
      L_ILIAC_VASC: 'Left Iliac Artery',
      R_FEMORAL: 'Right Femoral Artery',
      L_FEMORAL: 'Left Femoral Artery',
      LIVER_SPAN: 'Liver Span (Right MCL)',
      SHIFTING_DULLNESS: 'Shifting Dullness Test',
      FLUID_WAVE: 'Fluid Wave Test',
      CVA_R: 'Right Costovertebral Angle (CVA)',
      CVA_L: 'Left Costovertebral Angle (CVA)',
      MURPHY: "Murphy's Sign (RUQ)",
      MCBURNEY: "McBurney's Point (RLQ)",
      REBOUND: 'Rebound Tenderness (Blumberg)',
    },
    quadrantNames: {
      RUQ: 'RUQ',
      LUQ: 'LUQ',
      RLQ: 'RLQ',
      LLQ: 'LLQ',
    },
  },
  ar: {
    appTitle: 'محاكي الفحص البدني للبطن',
    stages: {
      inspection: { num: '1', label: 'الفحص بالنظر', dualLabel: 'Inspection – الفحص بالنظر', dockTitle: 'المرحلة ١ · الفحص بالنظر (Inspection)' },
      auscultation: { num: '2', label: 'التسمّع', dualLabel: 'Auscultation – التسمّع', dockTitle: 'المرحلة ٢ · التسمّع (Auscultation)' },
      percussion: { num: '3', label: 'القرع', dualLabel: 'Percussion – القرع', dockTitle: 'المرحلة ٣ · القرع (Percussion)' },
      palpation: { num: '4', label: 'الجس', dualLabel: 'Palpation – الجس', dockTitle: 'المرحلة ٤ · الجس (Palpation)' },
    },
    chartAndEvaluate: 'التوثيق والتقييم',
    casesBtn: 'الحالات (12)',
    trainingMode: 'التدريب',
    examinationMode: 'الاختبار',
    switchToExam: 'التبديل إلى وضع الاختبار',
    switchToTraining: 'التبديل إلى وضع التدريب',
    hideHistory: 'إخفاء القصة المرضية',
    showHistory: 'عرض القصة المرضية',
    chiefComplaintLabel: 'الشكوى الرئيسية:',
    fourQuadrants: '4 أرباع',
    nineRegions: '9 مناطق',
    cleanView: 'بدون خطوط',
    anatomyOverlay: 'الأعضاء',
    anatomyOn: 'إظهار الأعضاء',
    anatomyOff: 'الجلد فقط',
    cameraPresets: {
      oblique: 'جانب السرير',
      top: 'من الأعلى',
      tangential: 'إضاءة جانبية',
      patient_face: 'الوجه',
    },
    soundLibraryBtn: 'مكتبة الأصوات',
    volumeLabel: 'الصوت',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    replaySound: 'إعادة تشغيل الصوت',
    stopSound: 'إيقاف',
    hideControls: 'إخفاء الأدوات',
    showControls: 'إظهار أدوات الفحص',
    clickToExamine: 'انقر على البطن أو العلامات التشريحية ثلاثية الأبعاد للفحص',
    targetPrefix: 'الموقع:',
    techniqueGuidePrefix: 'دليل الفحص:',
    listeningBanner: 'جاري التسمّع للبطن — استمع لدورة الأصوات الكاملة قبل الانتقال',
    disclaimerShort: 'محاكاة تعليمية (Jarvis & Bates) · لا تغني عن التدريب السريري الفعلي',
    disclaimerFull: 'محاكاة تعليمية للتمريض فقط — لا تغني عن التدريب السريري الميداني أو الحكم المهني.',
    patientVoiceLines: {
      cvaPain: 'آه، هذا يؤلمني في أسفل ظهري!',
      aaaDanger: 'توقف! أشعر بألم شديد وخطير في المنتصف!',
      murphyPositive: 'آه! لا أستطيع إكمال الشهيق العميق بسبب الألم الحاد!',
      mcBurneyPositive: 'آي!! هنا تماماً! هذه أكثر نقطة تؤلمني!',
      reboundPositive: 'آخ!! رفع يدك آلمني أكثر من الضغط!',
      severeGeneric: 'آه! توقف من فضلك، هذا يؤلمني بشدة!',
      moderateGeneric: 'هذه المنطقة مؤلمة عند الضغط عليها.',
      mildGeneric: 'أشعر بانزعاج بسيط هنا.',
      percussionTender: 'حتى النقر الخفيف هنا يسبب لي ألماً.',
    },
    tools: {
      inspect_eye: {
        label: 'الفحص البصري المباشر',
        hint: 'قيّم شكل البطن، التناظر، سلامة الجلد، الندبات، التشققات، والسرة.',
      },
      inspect_light: {
        label: 'الإضاءة المماسية (Tangential)',
        hint: 'سلّط إضاءة جانبية مائلة عبر البطن لكشف الانتفاخات الدقيقة أو النبض أو التمعج المرئي.',
      },
      stethoscope_diaphragm: {
        label: 'غشاء السماعة (أصوات الأمعاء)',
        hint: 'انقر على الأرباع الأربعة. سيتم تشغيل الصوت تلقائياً — استمع للمدة الكاملة قبل الحكم بغياب الأصوات.',
      },
      stethoscope_bell: {
        label: 'جرس السماعة (اللغط الوعائي)',
        hint: 'انقر على النقاط الوعائية (الأبهر، الكلوي، الحرقفي، الفخذي) للتحقق من وجود لغط وعائي (Bruit).',
      },
      percuss_standard: {
        label: 'قرع الأرباع الأربعة',
        hint: 'اقرع الأرباع الأربعة بانتظام للتمييز بين الطبلة (Tympany) والأصمية (Dullness) وفرط الرنين.',
      },
      percuss_liver_span: {
        label: 'قياس امتداد الكبد (MCL)',
        hint: 'انقر على علامة الكبد في الربع العلوي الأيمن لقياس الامتداد العمودي للكبد (الطبيعي 6–12 سم).',
      },
      percuss_shifting_dullness: {
        label: 'اختبار الأصمية المتنقلة',
        hint: 'انقر على علامة الخاصرة اليمنى لاختبار انتقال السوائل عند تغيير وضعية المريض.',
      },
      percuss_fluid_wave: {
        label: 'اختبار موجة السوائل',
        hint: 'انقر على علامة الخاصرة اليسرى للتحقق من انتقال موجة السائل الحر عبر البطن.',
      },
      percuss_cva: {
        label: 'إيلام الزاوية الضلعية الفقارية (CVA)',
        hint: 'انقر على علامتي الزاوية الضلعية الفقارية الخلفية لتقييم إيلام الكليتين.',
      },
      palpate_light: {
        label: 'الجس السطحي (1–2 سم)',
        hint: 'ابدأ دائماً بجس لطيف وسطحى للأرباع الأربعة، واترك المناطق المؤلمة للنهاية.',
      },
      palpate_deep: {
        label: 'الجس العميق (4–5 سم)',
        hint: 'تقييم الكتل العميقة وحدود الأعضاء والتيبس. يُمنع الجس العميق عند الاشتباه بتمدد الأبهر البطني.',
      },
      palpate_murphy: {
        label: 'علامة مورفي (Murphy)',
        hint: 'انقر على علامة المرارة تحت الحافة الضلعية اليمنى أثناء الشهيق العميق.',
      },
      palpate_mcburney: {
        label: 'نقطة ماكبيرني (McBurney)',
        hint: 'انقر على علامة ماكبيرني في الربع السفلي الأيمن (ثلث المسافة من الشوكة الحرقفية إلى السرة).',
      },
      palpate_rebound: {
        label: 'الإيلام الارتدادي (Blumberg)',
        hint: 'انقر على علامة الارتداد لتقييم التهيج الصفاقي عبر الضغط البطيء ثم الرفع السريع.',
      },
    },
    caseLibrary: {
      title: 'مكتبة الحالات السريرية للمحاكاة',
      subtitle: 'اختر حالة المريض ووضع المحاكاة. مبني على معايير التقييم التمريضي Jarvis & Bates.',
      trainingDesc: 'إرشاد سريري خطوة بخطوة، تغذية راجعة فورية للتقنية، وتفسير مباشر للنتائج.',
      examDesc: 'تقييم سريري مستقل دون تلميحات تدريبية. يتم احتساب الدرجة النهائية بعد التسليم.',
      bestScore: 'أفضل نتيجة',
      activeCase: 'الحالة الحالية',
      loadCase: 'بدء الحالة',
      difficulty: { Foundational: 'أساسي', Intermediate: 'متوسط', Critical: 'حرج' },
      sex: { Female: 'أنثى', Male: 'ذكر' },
      casePrefix: 'الحالة',
    },
    collapseSidebar: 'إخفاء القائمة',
    expandSidebar: 'أدوات الفحص',
    stageToolsTitle: 'أدوات المرحلة وتعليمات الفحص',
    viewControlsTitle: 'العرض والتشريح',
    audioPlayerTitle: 'مشغل الأصوات الطبية',
    latestFindingTitle: 'آخر ملاحظة سريرية',
    patientHistoryBtn: 'القصة المرضية',
    soundLibrary: {
      title: 'مكتبة الأصوات السريرية (التسمّع والقرع)',
      subtitle: 'جميع أصوات الأمعاء والأوعية الدموية وقرع البطن قابلة للتشغيل والتحكم. التسجيلات السريرية الحقيقية موضحة كـ «تسجيل سريري حقيقي»، والنماذج الصوتية المُنشأة للأصوات غير المتوفرة موضحة بوضوح كـ «صوت مُحاكي».',
      bowelGroup: 'أصوات الأمعاء (غشاء السماعة)',
      vascularGroup: 'الأصوات الوعائية / اللغط (جرس السماعة)',
      percussionGroup: 'أصوات القرع البطني الأساسية',
      percussionAreasGroup: 'قرع المناطق البطنية (المعدة، الأمعاء، الكبد، الطحال)',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      resume: 'استئناف',
      replay: 'إعادة',
      stop: 'إيقاف',
      playing: 'قيد التشغيل',
      paused: 'متوقف مؤقتاً',
      availableLabel: 'تسجيل سريري حقيقي',
      simulatedLabel: 'صوت مُحاكي',
      unavailableLabel: 'التسجيل غير متوفر',
      unavailableRecordingNotice: 'التسجيل السريري الحقيقي غير متوفر في المصادر الطبية المفتوحة.',
      simulatedNotice: 'نموذج صوتي تعليمي مُحاكي — وليس تسجيلاً سريرياً حقيقياً.',
      absentSilenceNotice: 'محاكاة لسكون التمعج التام مع ضجيج ملامسة السماعة للجلد فقط (وليس تسجيلاً سريرياً حقيقياً).',
      sourceLabel: 'المصدر',
      noTrackSelected: 'اختر تشغيل لأي صوت أدناه أو افحص البطن باستخدام السماعة أو أداة القرع.',
      sounds: {
        bowel_normal: { name: 'أصوات أمعاء طبيعية', desc: 'تسجيل حقيقي لحركات الأمعاء الفسيولوجية: قرقرة ونقرات متقطعة (5–30/دقيقة).' },
        bowel_hyperactive: { name: 'أصوات أمعاء مفرطة النشاط', desc: 'تسجيل سريري حقيقي لاندفاعات الأمعاء عالية النبرة والرنين المعدني في انسداد الأمعاء.' },
        bowel_hypoactive: { name: 'أصوات أمعاء منخفضة النشاط', desc: 'أصوات خافتة ومتباعدة تفصلها فترات سكون طويلة (<5/دقيقة).' },
        bowel_absent: { name: 'غياب أصوات الأمعاء', desc: 'انعدام تام لأصوات التمعج المعوي (صوت ملامسة غشاء السماعة للجلد فقط).' },
        vasc_aortic: { name: 'لغط الشريان الأبهر (Aortic Bruit)', desc: 'حفيف وعائي مضطرب منخفض النبرة متزامن مع النبض في الخط الناصف.' },
        vasc_renal: { name: 'لغط الشريان الكلوي (Renal Bruit)', desc: 'صوت تدفق مضطرب عالي النبرة يمتد للانبساط في الجانب العلوي للسرة.' },
        vasc_iliac: { name: 'لغط الشريان الحرقفي (Iliac Bruit)', desc: 'حفيف انقباضي واضح في مسار الشريان الحرقفي السفلي.' },
        vasc_femoral: { name: 'لغط الشريان الفخذي (Femoral Bruit)', desc: 'لغط شرياني انقباضي سريع في المنطقة الإربية.' },
        vasc_reference_arterial: { name: 'لغط تضيق شرياني (مرجع سريري حقيقي)', desc: 'تسجيل حقيقي بالسماعة لتضيق شرياني بنسبة 70% (الشريان السباتي) لتوضيح صوت التدفق المضطرب.' },
        perc_tympany: { name: 'طبلة طبيعية (Normal Tympany)', desc: 'رنين موسيقي مجوّف شبيه بالطبل فوق الأمعاء الممتلئة بالهواء.' },
        perc_dullness: { name: 'أصمية (Dullness)', desc: 'ضربة قصيرة مكتومة فوق الأعضاء الصلبة أو السوائل (الكبد، الاستسقاء، المثانة).' },
        perc_hyperresonance: { name: 'فرط الرنين (Hyperresonance)', desc: 'رنين أعمق وأعلى شدة فوق الانتفاخ الغازي الشديد.' },
        perc_stomach: { name: 'منطقة المعدة (الفقاعة الهوائية المعدية)', desc: 'طبلة موسيقية أعلى حدة وأوضح رنيناً فوق حيز تراوبه في الربع العلوي الأيسر.' },
        perc_intestines: { name: 'منطقة الأمعاء (الحلقات المعوية)', desc: 'رنين طبلي متوسط الحدة عبر الحلقات المعوية الممتلئة بالهواء.' },
        perc_liver: { name: 'منطقة الكبد (الربع العلوي الأيمن / MCL)', desc: 'انتقال واضح من الرنين المجاور إلى أصمية كبدية مسطحة قصيرة عند حد الكبد.' },
        perc_spleen: { name: 'منطقة الطحال (المسافة الوربية 9–11 اليسرى)', desc: 'أصمية طحالية موضعية قصيرة بجوار الطبلة المعدية على الخط الإبطي المتوسط الأيسر.' },
      },
    },
    documentation: {
      title: 'التوثيق التمريضي والتقييم النهائي',
      tabs: { chart: 'السجل التمريضي', log: 'سجل الإجراءات', evaluation: 'النتيجة والتقييم' },
      chartIntro: 'سجّل نتائج الفحص الموضوعية واختر التشخيص السريري الأقرب قبل إرسال السجل للتقييم.',
      syncObserved: 'مزامنة النتائج المرصودة',
      contourLabel: 'شكل البطن (Contour)',
      contourOptions: [
        'مسطح وغير منتفخ',
        'مستدير / امتلاء خفيف',
        'انتفاخ متناظر يشبه القبة',
        'بارز مع انتفاخ الخاصرتين',
        'امتلاء غير متناظر في الربع العلوي الأيمن',
        'امتلاء غير متناظر في الربع العلوي الأيسر',
        'بروز أملس في المنطقة فوق العانة',
        'بروز موضعي عند السرة',
        'بروز نابض مرئي في المنطقة الشرسوفية',
      ],
      symmetryLabel: 'التناظر وحركة التنفس',
      symmetryPlaceholder: 'مثال: متناظر ثنائياً، تثبيت تنفسي، امتلاء علوي أيمن...',
      skinLabel: 'الجلد، الندبات، التشققات، السرة، النبض والتمعج',
      skinPlaceholder: 'مثال: سرة مقلوبة للداخل، ندبة جراحية، رأس ميدوزا، تمعج مرئي...',
      bowelLabel: 'أصوات الأمعاء (التسمّع)',
      bowelOptions: [
        'طبيعية (نشطة في الأرباع الأربعة)',
        'مفرطة النشاط (رنين معدني عالي النبرة)',
        'منخفضة النشاط (خافتة ومتباعدة)',
        'غائبة (تم التأكد خلال مدة استماع كاملة)',
      ],
      vascularLabel: 'الأصوات الوعائية (اللغط)',
      vascularPlaceholder: 'مثال: لا يوجد لغط / لغط أبهري حاد...',
      percussionLabel: 'نتائج القرع وامتداد الكبد',
      percussionPlaceholder: 'مثال: طبلة عامة، أصمية بالخاصرة، فرط رنين، امتداد الكبد 16.5 سم...',
      specialTestsLabel: 'الاختبارات الخاصة (الأصمية المتنقلة، موجة السوائل، CVA، مورفي، ماكبيرني، الارتداد)',
      specialTestsPlaceholder: 'مثال: علامة مورفي إيجابية / أصمية متنقلة إيجابية...',
      palpationLabel: 'نتائج الجس (الإيلام السطحي/العميق، الدفاع العضلي، الصلابة، الكتل)',
      palpationPlaceholder: 'وثّق موقع الإيلام، الدفاع اللاإرادي، الصلابة اللوحية، أو موانع الجس العميق...',
      conditionLabel: 'التشخيص السريري المبدئي',
      conditionSelectPlaceholder: 'اختر الحالة السريرية المحددة...',
      summaryNoteLabel: 'الخلاصة السريرية وخطة التمريض',
      summaryNotePlaceholder: 'ملخص التفسير السريري وإجراءات المتابعة أو التبليغ...',
      noActionsLog: 'لم يتم تسجيل أي خطوات فحص بعد. عد إلى نموذج المريض ثلاثي الأبعاد للبدء.',
      emptyEvaluation: 'أكمل الفحص البدني واملأ السجل التمريضي ثم اضغط على إرسال للتقييم من 100 درجة.',
      goToChart: 'الانتقال إلى السجل التمريضي',
      scoreSubtitle: 'التقييم السريري النهائي',
      competentMsg: 'أداء سريري متقن — تسلسل صحيح وتغطية شاملة والتزام عالٍ بالسلامة.',
      developingMsg: 'مستوى متقدم قيد التطوير — راجع العلامات المفقودة ودقة التوثيق.',
      remediationMsg: 'يحتاج إلى تدريب موجّه — راجع تسلسل Jarvis & Bates وقواعد السلامة.',
      rubric: {
        sequence: 'التسلسل',
        coverage: 'التغطية',
        technique: 'التقنية',
        findings: 'دقة النتائج',
        safety: 'السلامة',
        charting: 'التوثيق',
      },
      strengthsTitle: 'نقاط القوة السريرية',
      mistakesTitle: 'الأخطاء والخطوات المفقودة',
      recommendationsTitle: 'توصيات للتحسين',
      clinicalSummaryTitle: 'الملخص السريري للحالة',
      pearlsTitle: 'درر سريرية (Jarvis & Bates):',
      restartCase: 'إعادة الحالة',
      switchCase: 'تغيير الحالة',
      submitEvaluate: 'إرسال وحساب التقييم النهائي',
      reEvaluate: 'إعادة تقييم السجل المحدّث',
      recordedActions: 'إجراء مسجل',
    },
    zoneNames: {
      GENERAL: 'فحص البطن العام',
      RUQ: 'الربع العلوي الأيمن (RUQ)',
      LUQ: 'الربع العلوي الأيسر (LUQ)',
      RLQ: 'الربع السفلي الأيمن (RLQ)',
      LLQ: 'الربع السفلي الأيسر (LLQ)',
      R_HYPOCHONDRIAC: 'المنطقة المراقية اليمنى',
      EPIGASTRIC: 'المنطقة الشرسوفية',
      L_HYPOCHONDRIAC: 'المنطقة المراقية اليسرى',
      R_LUMBAR: 'المنطقة القطنية (الخاصرة) اليمنى',
      UMBILICAL: 'المنطقة السرية',
      L_LUMBAR: 'المنطقة القطنية (الخاصرة) اليسرى',
      R_ILIAC: 'المنطقة الحرقفية اليمنى',
      HYPOGASTRIC: 'المنطقة الخثلية (فوق العانة)',
      L_ILIAC: 'المنطقة الحرقفية اليسرى',
      AORTIC: 'الشريان الأبهر البطني',
      R_RENAL: 'الشريان الكلوي الأيمن',
      L_RENAL: 'الشريان الكلوي الأيسر',
      R_ILIAC_VASC: 'الشريان الحرقفي الأيمن',
      L_ILIAC_VASC: 'الشريان الحرقفي الأيسر',
      R_FEMORAL: 'الشريان الفخذي الأيمن',
      L_FEMORAL: 'الشريان الفخذي الأيسر',
      LIVER_SPAN: 'امتداد الكبد (الخط الناصف للترقوة)',
      SHIFTING_DULLNESS: 'اختبار الأصمية المتنقلة',
      FLUID_WAVE: 'اختبار موجة السوائل',
      CVA_R: 'الزاوية الضلعية الفقارية اليمنى (CVA)',
      CVA_L: 'الزاوية الضلعية الفقارية اليسرى (CVA)',
      MURPHY: 'علامة مورفي (الربع العلوي الأيمن)',
      MCBURNEY: 'نقطة ماكبيرني (الربع السفلي الأيمن)',
      REBOUND: 'الإيلام الارتدادي (بلومبرغ)',
    },
    quadrantNames: {
      RUQ: 'الربع العلوي الأيمن',
      LUQ: 'الربع العلوي الأيسر',
      RLQ: 'الربع السفلي الأيمن',
      LLQ: 'الربع السفلي الأيسر',
    },
  },
};
