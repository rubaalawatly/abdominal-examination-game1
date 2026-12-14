import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  AudioLines,
  Check,
  Eye,
  Grid2x2,
  Grid3x3,
  Hand,
  Layers,
  Lightbulb,
  PanelLeftClose,
  Pause,
  Play,
  RotateCcw,
  Square,
  Stethoscope,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  AnatomicalZoneId,
  ClinicalCase,
  ExamActionRecord,
  ExamStage,
  ExamTool,
  GameMode,
  OverlayGridMode,
} from '../types/clinical';
import { AudioPlaybackState, MEDICAL_SOUND_CATALOG, medicalAudio } from '../utils/medicalAudio';
import { CameraPreset } from './ClinicalViewport3D';

export const STAGE_ORDER_IDS: ExamStage[] = ['inspection', 'auscultation', 'percussion', 'palpation'];

export const STAGE_TOOL_IDS: Record<ExamStage, ExamTool[]> = {
  inspection: ['inspect_eye', 'inspect_light'],
  auscultation: ['stethoscope_diaphragm', 'stethoscope_bell'],
  percussion: [
    'percuss_standard',
    'percuss_liver_span',
    'percuss_shifting_dullness',
    'percuss_fluid_wave',
    'percuss_cva',
  ],
  palpation: [
    'palpate_light',
    'palpate_deep',
    'palpate_murphy',
    'palpate_mcburney',
    'palpate_rebound',
  ],
};

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface ExamSidebarProps {
  isCollapsed: boolean;
  onCollapse: () => void;
  lang: Language;
  mode: GameMode;
  onChangeMode: (nextMode: GameMode) => void;
  clinicalCase: ClinicalCase;
  activeStage: ExamStage;
  onSelectStage: (stage: ExamStage) => void;
  activeTool: ExamTool;
  onSelectTool: (tool: ExamTool) => void;
  onInspectGeneral: (tool: 'inspect_eye' | 'inspect_light') => void;
  overlayGrid: OverlayGridMode;
  onChangeGrid: (grid: OverlayGridMode) => void;
  showOrgans: boolean;
  onToggleOrgans: () => void;
  cameraPreset: CameraPreset;
  onChangeCameraPreset: (preset: CameraPreset) => void;
  hoveredZone: AnatomicalZoneId | null;
  lastAction: ExamActionRecord | null;
  completedCounts: {
    inspection: boolean;
    auscultatedQuadrants: number;
    percussedQuadrants: number;
    palpatedQuadrants: number;
  };
  volume: number;
  isMuted: boolean;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onOpenSoundLibrary: () => void;
}

export const ExamSidebar: React.FC<ExamSidebarProps> = ({
  isCollapsed,
  onCollapse,
  lang,
  mode,
  onChangeMode,
  activeStage,
  onSelectStage,
  activeTool,
  onSelectTool,
  onInspectGeneral,
  overlayGrid,
  onChangeGrid,
  showOrgans,
  onToggleOrgans,
  cameraPreset,
  onChangeCameraPreset,
  lastAction,
  completedCounts,
  volume,
  isMuted,
  onChangeVolume,
  onToggleMute,
  onOpenSoundLibrary,
}) => {
  const [audioState, setAudioState] = useState<AudioPlaybackState>({
    isPlaying: false,
    isPaused: false,
    activeSampleId: null,
    unavailableSampleId: null,
    currentTime: 0,
    duration: 0,
    volume: 0.85,
    isMuted: false,
    error: null,
  });

  useEffect(() => {
    return medicalAudio.subscribe(setAudioState);
  }, []);

  if (isCollapsed) return null;

  const t = TRANSLATIONS[lang];
  const stageTools = STAGE_TOOL_IDS[activeStage];
  const currentToolMeta = t.tools[activeTool] ?? t.tools[stageTools[0]];

  const getStageIcon = (stage: ExamStage) => {
    if (stage === 'inspection') return Eye;
    if (stage === 'auscultation') return Stethoscope;
    if (stage === 'percussion') return Activity;
    return Hand;
  };

  const getStageDone = (stage: ExamStage) => {
    if (stage === 'inspection') return completedCounts.inspection;
    if (stage === 'auscultation') return completedCounts.auscultatedQuadrants === 4;
    if (stage === 'percussion') return completedCounts.percussedQuadrants === 4;
    return completedCounts.palpatedQuadrants === 4;
  };

  const getStageProgressText = (stage: ExamStage) => {
    if (stage === 'inspection') {
      return completedCounts.inspection ? '1/1' : '0/1';
    }
    if (stage === 'auscultation') return `${completedCounts.auscultatedQuadrants}/4`;
    if (stage === 'percussion') return `${completedCounts.percussedQuadrants}/4`;
    return `${completedCounts.palpatedQuadrants}/4`;
  };

  const activeSampleEntry = audioState.activeSampleId
    ? MEDICAL_SOUND_CATALOG[audioState.activeSampleId]
    : null;

  return (
    <aside
      className="hidden md:flex flex-col w-[300px] lg:w-[324px] shrink-0 bg-white border-e border-slate-200 h-full overflow-hidden z-20"
      aria-label="Clinical examination controls"
    >
      {/* Sidebar Top: Mode Switch & Collapse */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
        <div className="flex items-center p-0.5 bg-slate-200/80 rounded-lg" role="group">
          <button
            type="button"
            onClick={() => onChangeMode('training')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'training'
                ? 'bg-white text-sky-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.trainingMode}
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('examination')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'examination'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.examinationMode}
          </button>
        </div>

        <button
          type="button"
          onClick={onCollapse}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-md transition-colors cursor-pointer"
          title={t.collapseSidebar}
        >
          <PanelLeftClose className="w-4 h-4 rtl:rotate-180" />
          <span>{t.collapseSidebar}</span>
        </button>
      </div>

      {/* Scrollable Sidebar Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* 1. Compact 4-Stage Navigation Menu */}
        <section className="space-y-1.5">
          {STAGE_ORDER_IDS.map((stageId) => {
            const st = t.stages[stageId];
            const Icon = getStageIcon(stageId);
            const active = activeStage === stageId;
            const done = getStageDone(stageId);

            return (
              <button
                key={stageId}
                type="button"
                onClick={() => onSelectStage(stageId)}
                className={`w-full px-3 py-2 rounded-lg text-start flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-700 text-white font-semibold'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {st.num}. {st.dualLabel}
                  </span>
                </span>
                <span
                  className={`font-mono-tabular text-[11px] flex items-center gap-1 shrink-0 ${
                    active ? 'text-sky-100' : 'text-slate-500'
                  }`}
                >
                  {getStageProgressText(stageId)}
                  {done && (
                    <Check
                      className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-emerald-600'}`}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </section>

        {/* 2. Stage-Specific Tools & Instruction (ONLY for active stage) */}
        <section className="space-y-2.5 pt-3 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-900">{t.stageToolsTitle}</div>

          <div className="space-y-1.5">
            {stageTools.map((toolId) => {
              const selected = activeTool === toolId;
              return (
                <button
                  key={toolId}
                  type="button"
                  onClick={() => {
                    onSelectTool(toolId);
                    if (toolId === 'inspect_eye' || toolId === 'inspect_light') {
                      onInspectGeneral(toolId);
                    }
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-medium text-start flex items-center gap-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-sky-50 text-sky-900 border border-sky-300 font-semibold'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {toolId === 'inspect_light' && <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                  <span className="truncate">{t.tools[toolId].label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-2.5 border border-slate-100">
            {currentToolMeta.hint}
          </p>
        </section>

        {/* 3. Authentic Clinical Audio Player */}
        <section className="space-y-2.5 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-900">{t.audioPlayerTitle}</div>
            <button
              type="button"
              onClick={onOpenSoundLibrary}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              <AudioLines className="w-3.5 h-3.5" />
              <span>{t.soundLibraryBtn}</span>
            </button>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 space-y-2">
            {audioState.unavailableSampleId ? (
              <div className="space-y-1.5 text-xs">
                <div className="flex items-start gap-1.5 text-amber-900 font-medium">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {t.soundLibrary.sounds[audioState.unavailableSampleId].name}:{' '}
                    {t.soundLibrary.unavailableLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {audioState.unavailableSampleId === 'bowel_absent'
                    ? t.soundLibrary.absentSilenceNotice
                    : t.soundLibrary.unavailableRecordingNotice}
                </p>
              </div>
            ) : audioState.activeSampleId ? (
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-900 truncate">
                  {t.soundLibrary.sounds[audioState.activeSampleId].name}
                </div>
                {activeSampleEntry && (
                  <div
                    className={`text-[11px] leading-snug ${
                      activeSampleEntry.sourceType === 'authentic'
                        ? 'text-emerald-700'
                        : 'text-amber-800'
                    }`}
                  >
                    {activeSampleEntry.sourceType === 'authentic'
                      ? `${t.soundLibrary.availableLabel} · ${activeSampleEntry.sourceAttribution}`
                      : `${t.soundLibrary.simulatedLabel} · ${t.soundLibrary.simulatedNotice}`}
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isMuted) onToggleMute();
                      medicalAudio.togglePlayPause();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    {audioState.isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>{t.soundLibrary.pause}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{audioState.isPaused ? t.soundLibrary.resume : t.soundLibrary.play}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isMuted) onToggleMute();
                      medicalAudio.replayLast();
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"
                    title={t.soundLibrary.replay}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => medicalAudio.stopAll()}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs font-medium cursor-pointer"
                    title={t.soundLibrary.stop}
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-slate-500">
                    {formatTime(audioState.currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={audioState.duration > 0 ? audioState.duration : 1}
                    step={0.1}
                    value={audioState.currentTime}
                    onChange={(e) => medicalAudio.seekTo(Number(e.target.value))}
                    aria-label="Audio playback position"
                    className="flex-1 accent-sky-700 cursor-pointer"
                  />
                  <span className="font-mono-tabular text-[11px] text-slate-500">
                    {formatTime(audioState.duration)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {t.soundLibrary.noTrackSelected}
              </p>
            )}

            {/* Volume Control */}
            <div className="flex items-center gap-2 pt-1 border-t border-slate-200/70">
              <button
                type="button"
                onClick={onToggleMute}
                className={`p-1 rounded transition-colors cursor-pointer ${
                  isMuted ? 'text-rose-600 bg-rose-50' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label={isMuted ? t.unmute : t.mute}
                title={isMuted ? t.unmute : t.mute}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                aria-label={t.volumeLabel}
                className="flex-1 accent-sky-700 cursor-pointer"
              />
              <span className="font-mono-tabular text-[11px] text-slate-500 w-8 text-end">
                {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
              </span>
            </div>
          </div>
        </section>

        {/* 4. Latest Observation / Feedback */}
        {lastAction && (
          <section className="space-y-2 pt-3 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-900">{t.latestFindingTitle}</div>

            {lastAction.safetyAlert && (
              <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-lg p-2.5 text-xs font-medium">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{lastAction.safetyAlert}</span>
              </div>
            )}

            {lastAction.sequenceWarning && mode === 'training' && (
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-2.5 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{lastAction.sequenceWarning}</span>
              </div>
            )}

            <div className="text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
              <div className="font-semibold text-slate-900 mb-0.5">{lastAction.zoneLabel}</div>
              <div>{lastAction.findingText}</div>
            </div>
          </section>
        )}

        {/* 5. Patient View & Anatomy Controls */}
        <section className="space-y-2.5 pt-3 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-900">{t.viewControlsTitle}</div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeGrid('quadrants')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                overlayGrid === 'quadrants'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>{t.fourQuadrants}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeGrid('regions')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                overlayGrid === 'regions'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              <span>{t.nineRegions}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeGrid('none')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                overlayGrid === 'none'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t.cleanView}</span>
            </button>
            <button
              type="button"
              onClick={onToggleOrgans}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                showOrgans
                  ? 'bg-rose-700 text-white border-rose-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t.anatomyOverlay}</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {(['oblique', 'top', 'tangential', 'patient_face'] as CameraPreset[]).map((camId) => (
              <button
                key={camId}
                type="button"
                onClick={() => onChangeCameraPreset(camId)}
                className={`px-1.5 py-1.5 text-[11px] font-medium rounded-md transition-colors truncate cursor-pointer ${
                  cameraPreset === camId
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                title={t.cameraPresets[camId]}
              >
                {t.cameraPresets[camId]}
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
};
