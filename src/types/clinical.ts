export type GameMode = 'training' | 'examination';

export type ExamStage = 'inspection' | 'auscultation' | 'percussion' | 'palpation';

export type OverlayGridMode = 'quadrants' | 'regions' | 'none';

export type QuadrantId = 'RUQ' | 'LUQ' | 'RLQ' | 'LLQ';

export type NineRegionId =
  | 'R_HYPOCHONDRIAC'
  | 'EPIGASTRIC'
  | 'L_HYPOCHONDRIAC'
  | 'R_LUMBAR'
  | 'UMBILICAL'
  | 'L_LUMBAR'
  | 'R_ILIAC'
  | 'HYPOGASTRIC'
  | 'L_ILIAC';

export type VascularSiteId =
  | 'AORTIC'
  | 'R_RENAL'
  | 'L_RENAL'
  | 'R_ILIAC_VASC'
  | 'L_ILIAC_VASC'
  | 'R_FEMORAL'
  | 'L_FEMORAL';

export type SpecialSiteId =
  | 'LIVER_SPAN'
  | 'SHIFTING_DULLNESS'
  | 'FLUID_WAVE'
  | 'CVA_R'
  | 'CVA_L'
  | 'MURPHY'
  | 'MCBURNEY'
  | 'REBOUND';

export type AnatomicalZoneId = QuadrantId | NineRegionId | VascularSiteId | SpecialSiteId;

export type ExamTool =
  | 'inspect_eye'
  | 'inspect_light'
  | 'stethoscope_diaphragm'
  | 'stethoscope_bell'
  | 'percuss_standard'
  | 'percuss_liver_span'
  | 'percuss_shifting_dullness'
  | 'percuss_fluid_wave'
  | 'percuss_cva'
  | 'palpate_light'
  | 'palpate_deep'
  | 'palpate_murphy'
  | 'palpate_mcburney'
  | 'palpate_rebound';

export type BowelSoundType = 'normal' | 'hyperactive' | 'hypoactive' | 'absent';
export type VascularSoundType = 'none' | 'bruit_systolic' | 'bruit_turbulent';
export type PercussionSoundType = 'tympany' | 'dullness' | 'hyperresonance';

export type PatientReactionLevel = 'calm' | 'mild_discomfort' | 'moderate_pain' | 'severe_pain' | 'alert';

export type AbdomenContour =
  | 'flat'
  | 'rounded'
  | 'protuberant_ascites'
  | 'distended_gas'
  | 'asymmetric_ruq'
  | 'asymmetric_luq'
  | 'suprapubic_bulge'
  | 'umbilical_bulge';

export interface PatientVisualProfile {
  contour: AbdomenContour;
  distensionFactor: number; // 0 to 1
  skinTone: string;
  jaundiceTint: number; // 0 to 1
  striaeVisible: boolean;
  striaeColor: 'silver' | 'purple' | 'none';
  caputMedusae: boolean;
  surgicalScar: 'none' | 'ruq_kocher' | 'rlq_mcburney' | 'midline';
  umbilicus: 'inverted' | 'flat' | 'everted';
  visiblePulsation: boolean;
  visiblePeristalsis: boolean;
  ruqMassBulge: number; // hepatomegaly
  luqMassBulge: number; // splenomegaly
  suprapubicBulge: number; // bladder distension
  herniaBulge: number; // abdominal hernia
  baselineExpression: 'calm' | 'anxious' | 'distressed';
  kneesFlexedPreference: boolean;
}

export interface QuadrantFindings {
  bowelSound: BowelSoundType;
  bowelClicksPerMin: number;
  bowelSummary: string;
  percussionSound: PercussionSoundType;
  percussionSummary: string;
  lightPalpationTenderness: 0 | 1 | 2 | 3; // 0 none, 1 mild, 2 moderate, 3 severe
  deepPalpationTenderness: 0 | 1 | 2 | 3;
  guarding: 'none' | 'voluntary' | 'involuntary';
  rigidity: boolean;
  palpationSummary: string;
  massOrOrgan: string | null;
  patientVoiceLine: string | null;
}

export interface ClinicalCase {
  id: string;
  caseNumber: number;
  title: string;
  shortTitle: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Critical';
  patientName: string;
  age: number;
  sex: 'Female' | 'Male';
  chiefComplaint: string;
  clinicalHistory: string;
  vitals: {
    bp: string;
    hr: number;
    rr: number;
    tempC: string;
    painScore: number;
  };
  visualProfile: PatientVisualProfile;
  inspectionFindings: {
    contour: string;
    symmetry: string;
    skinAndScars: string;
    umbilicus: string;
    pulsationsAndPeristalsis: string;
    clinicalNote: string;
    expectedAbnormalities: string[];
  };
  quadrants: Record<QuadrantId, QuadrantFindings>;
  vascularSounds: Record<VascularSiteId, { sound: VascularSoundType; description: string }>;
  specialTests: {
    liverSpanCm: number;
    liverSpanFinding: string;
    shiftingDullness: 'negative' | 'positive';
    shiftingDullnessFinding: string;
    fluidWave: 'negative' | 'positive';
    fluidWaveFinding: string;
    cvaRight: 'negative' | 'positive';
    cvaLeft: 'negative' | 'positive';
    cvaFinding: string;
    murphySign: 'negative' | 'positive';
    murphyFinding: string;
    mcBurneySign: 'negative' | 'positive';
    mcBurneyFinding: string;
    reboundTenderness: 'negative' | 'positive';
    reboundFinding: string;
  };
  safetyRules: {
    avoidDeepPalpation: boolean;
    avoidDeepPalpationReason?: string;
    palpateTenderQuadrantLast?: QuadrantId;
    requireFullAuscultationForAbsent: boolean;
  };
  expectedDocumentation: {
    contour: string;
    bowelSounds: string;
    percussion: string;
    palpation: string;
    primaryConditionId: string;
    keyFindingsList: string[];
  };
  clinicalSummary: string;
  jarvisBatesPearls: string[];
}

export interface ExamActionRecord {
  id: string;
  timestamp: number;
  stage: ExamStage;
  tool: ExamTool;
  zone: AnatomicalZoneId | 'GENERAL';
  zoneLabel: string;
  findingText: string;
  isAbnormal: boolean;
  safetyAlert?: string;
  sequenceWarning?: string;
  durationSec?: number;
}

export interface StudentDocumentation {
  contour: string;
  symmetry: string;
  skinObservations: string;
  bowelSounds: string;
  vascularBruits: string;
  percussionNote: string;
  specialTests: string;
  palpationFindings: string;
  suspectedConditionId: string;
  clinicalImpressionNote: string;
}

export interface EvaluationBreakdown {
  totalScore: number;
  sequenceScore: number; // /20
  locationCoverageScore: number; // /20
  toolTechniqueScore: number; // /20
  findingsAccuracyScore: number; // /20
  clinicalSafetyScore: number; // /10
  documentationScore: number; // /10
  mistakes: string[];
  missedSteps: string[];
  recommendations: string[];
  strengths: string[];
}

export interface SavedCaseProgress {
  caseId: string;
  bestScore: number;
  attempts: number;
  lastMode: GameMode;
  completedAt: number;
}
