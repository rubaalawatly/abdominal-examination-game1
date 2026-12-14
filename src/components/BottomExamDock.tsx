import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  AudioLines,
  ChevronDown,
  ChevronUp,
  Eye,
  Grid2x2,
  Grid3x3,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  ExamActionRecord,
  ExamStage,
  ExamTool,
  GameMode,
  OverlayGridMode,
} from '../types/clinical';
import { AudioPlaybackState, MEDICAL_SOUND_CATALOG, medicalAudio } from '../utils/medicalAudio';
import { CameraPreset } from './ClinicalViewport3D';
import { STAGE_ORDER_IDS, STAGE_TOOL_IDS } from './ExamSidebar';

interface BottomExamDockProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeStage: ExamStage;
  onSelectStage: (stage: ExamStage) => void;
  activeTool: ExamTool;
  onSelectTool: (tool: ExamTool) => void;
  onInspectGeneral: (tool: 'inspect_eye' | 'inspect_light') => void;
  mode: GameMode;
  onChangeMode: (nextMode: GameMode) => void;
  lang: Language;
  overlayGrid: OverlayGridMode;
  onChangeGrid: (grid: OverlayGridMode) => void;
  showOrgans: boolean;
  onToggleOrgans: () => void;
  cameraPreset: CameraPreset;
  onChangeCameraPreset: (preset: CameraPreset) => void;
  lastAction: ExamActionRecord | null;
  volume: number;
  isMuted: boolean;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onOpenSoundLibrary: () => void;
}

/**
 * Mobile-only compact collapsible bottom drawer (< md).
 * Keeps the 3D patient unobstructed when collapsed, with >= 44px touch targets when expanded.
 */
export const BottomExamDock: React.FC<BottomExamDockProps> = ({
  isCollapsed,
  onToggleCollapse,
  activeStage,
  onSelectStage,
  activeTool,
  onSelectTool,
  onInspectGeneral,
  mode,
  onChangeMode,
  lang,
  overlayGrid,
  onChangeGrid,
  showOrgans,
  onToggleOrgans,
  lastAction,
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

  const t = TRANSLATIONS[lang];
  const toolIds = STAGE_TOOL_IDS[activeStage];
  const currentToolMeta = t.tools[activeTool] ?? t.tools[toolIds[0]];

  return (
    <div className="md:hidden pointer-events-none fixed bottom-2 inset-x-2 z-30 flex flex-col items-center">
      {/* Compact Drawer Toggle Button */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-4 min-h-[40px] bg-white border border-slate-200 rounded-lg shadow-md text-xs font-semibold text-slate-800 cursor-pointer"
      >
        {isCollapsed ? (
          <>
            <ChevronUp className="w-4 h-4 text-sky-700" />
            <span>{t.showControls}</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-4 h-4 text-slate-600" />
            <span>{t.hideControls}</span>
          </>
        )}
      </button>

      {!isCollapsed && (
        <div className="pointer-events-auto w-full max-h-[52vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl p-3 space-y-3">
          {/* 1. Stage Selector */}
          <div className="grid grid-cols-4 gap-1">
            {STAGE_ORDER_IDS.map((stageId) => {
              const st = t.stages[stageId];
              const active = activeStage === stageId;
              return (
                <button
                  key={stageId}
                  type="button"
                  onClick={() => onSelectStage(stageId)}
                  className={`min-h-[44px] px-1.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    active ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {st.num}. {st.label}
                </button>
              );
            })}
          </div>

          {/* 2. Stage-Specific Tools */}
          <div className="flex flex-wrap gap-1.5">
            {toolIds.map((id) => {
              const selected = activeTool === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onSelectTool(id);
                    if (id === 'inspect_eye' || id === 'inspect_light') {
                      onInspectGeneral(id);
                    }
                  }}
                  className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    selected
                      ? 'bg-sky-50 text-sky-900 border border-sky-400 font-semibold'
                      : 'bg-slate-50 text-slate-700 border border-slate-200'
                  }`}
                >
                  {id === 'inspect_light' && <Lightbulb className="w-3.5 h-3.5 text-amber-600" />}
                  <span>{t.tools[id].label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">{currentToolMeta.hint}</p>

          {/* 3. Mobile Audio Player & Sound Library */}
          {(audioState.activeSampleId || audioState.unavailableSampleId) && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 space-y-2">
              {audioState.unavailableSampleId ? (
                <div className="flex items-start gap-1.5 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {t.soundLibrary.sounds[audioState.unavailableSampleId].name} —{' '}
                    {t.soundLibrary.unavailableLabel}
                  </span>
                </div>
              ) : (
                audioState.activeSampleId && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-900 truncate">
                        {t.soundLibrary.sounds[audioState.activeSampleId].name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (isMuted) onToggleMute();
                          medicalAudio.togglePlayPause();
                        }}
                        className="min-h-[40px] px-3 rounded-md bg-sky-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        {audioState.isPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (isMuted) onToggleMute();
                          medicalAudio.replayLast();
                        }}
                        className="min-h-[40px] px-2.5 rounded-md bg-white border border-slate-200 text-slate-700 cursor-pointer"
                        aria-label={t.soundLibrary.replay}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => medicalAudio.stopAll()}
                        className="min-h-[40px] px-2.5 rounded-md bg-white border border-slate-200 text-rose-700 cursor-pointer"
                        aria-label={t.soundLibrary.stop}
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                  <div
                    className={`text-[11px] leading-snug ${
                      MEDICAL_SOUND_CATALOG[audioState.activeSampleId].sourceType === 'authentic'
                        ? 'text-emerald-700'
                        : 'text-amber-800'
                    }`}
                  >
                    {MEDICAL_SOUND_CATALOG[audioState.activeSampleId].sourceType === 'authentic'
                      ? t.soundLibrary.availableLabel
                      : `${t.soundLibrary.simulatedLabel} · ${t.soundLibrary.simulatedNotice}`}
                  </div>
                </div>
                )
              )}
            </div>
          )}

          {/* 4. Latest Finding */}
          {lastAction && (
            <div className="space-y-1.5 text-xs">
              {lastAction.safetyAlert && (
                <div className="flex items-start gap-1.5 bg-rose-50 border border-rose-200 text-rose-900 rounded-lg p-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{lastAction.safetyAlert}</span>
                </div>
              )}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-700">
                <strong className="text-slate-900">{lastAction.zoneLabel}: </strong>
                {lastAction.findingText}
              </div>
            </div>
          )}

          {/* 5. Quick View, Mode, Volume, Sound Library */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeGrid('quadrants')}
                className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer ${
                  overlayGrid === 'quadrants' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeGrid('regions')}
                className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer ${
                  overlayGrid === 'regions' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Grid3x3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeGrid('none')}
                className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer ${
                  overlayGrid === 'none' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleOrgans}
                className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer ${
                  showOrgans ? 'bg-rose-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeMode(mode === 'training' ? 'examination' : 'training')}
                className="min-h-[40px] px-2.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
              >
                {mode === 'training' ? t.trainingMode : t.examinationMode}
              </button>
              <button
                type="button"
                onClick={onOpenSoundLibrary}
                className="min-h-[40px] px-2.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <AudioLines className="w-3.5 h-3.5" />
                <span>{t.soundLibraryBtn}</span>
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="min-h-[40px] px-2.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                aria-label={isMuted ? t.unmute : t.mute}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                aria-label={t.volumeLabel}
                className="w-16 accent-sky-700 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
