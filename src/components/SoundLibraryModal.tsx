import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  AudioPlaybackState,
  MEDICAL_SOUND_CATALOG,
  medicalAudio,
  SoundSampleId,
} from '../utils/medicalAudio';

interface SoundLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  volume: number;
  isMuted: boolean;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
}

const SOUND_GROUPS: {
  groupKey: 'bowelGroup' | 'vascularGroup' | 'percussionGroup' | 'percussionAreasGroup';
  items: SoundSampleId[];
}[] = [
  {
    groupKey: 'bowelGroup',
    items: ['bowel_normal', 'bowel_hyperactive', 'bowel_hypoactive', 'bowel_absent'],
  },
  {
    groupKey: 'vascularGroup',
    items: [
      'vasc_reference_arterial',
      'vasc_aortic',
      'vasc_renal',
      'vasc_iliac',
      'vasc_femoral',
    ],
  },
  {
    groupKey: 'percussionGroup',
    items: ['perc_tympany', 'perc_dullness', 'perc_hyperresonance'],
  },
  {
    groupKey: 'percussionAreasGroup',
    items: ['perc_stomach', 'perc_intestines', 'perc_liver', 'perc_spleen'],
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const SoundLibraryModal: React.FC<SoundLibraryModalProps> = ({
  isOpen,
  onClose,
  lang,
  volume,
  isMuted,
  onChangeVolume,
  onToggleMute,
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

  if (!isOpen) return null;

  const t = TRANSLATIONS[lang].soundLibrary;
  const common = TRANSLATIONS[lang];

  const activeEntry = audioState.activeSampleId
    ? MEDICAL_SOUND_CATALOG[audioState.activeSampleId]
    : null;
  const progressPct =
    audioState.duration > 0
      ? Math.min(100, (audioState.currentTime / audioState.duration) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-lab-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="min-w-0 max-w-2xl">
            <h2 id="sound-lab-title" className="text-base sm:text-lg font-semibold text-slate-900">
              {t.title}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.subtitle}</p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Master Volume Control */}
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                className="text-slate-700 hover:text-slate-900 cursor-pointer"
                aria-label={isMuted ? common.unmute : common.mute}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-600" />
                ) : (
                  <Volume2 className="w-4 h-4 text-sky-700" />
                )}
              </button>
              <label htmlFor="sound-lab-volume" className="text-xs font-medium text-slate-600 hidden sm:inline">
                {common.volumeLabel}
              </label>
              <input
                id="sound-lab-volume"
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                className="w-20 sm:w-24 accent-sky-700 cursor-pointer"
              />
              <span className="text-xs font-mono-tabular text-slate-600 w-9 text-end">
                {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
              aria-label="Close sound library"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Integrated Audio Player Bar (Play / Pause / Replay / Stop / Seek) */}
        <div className="px-5 py-3 bg-slate-900 text-slate-100 flex flex-col gap-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-medium text-white truncate">
                {audioState.activeSampleId
                  ? `${audioState.isPlaying ? t.playing : t.paused}: ${
                      t.sounds[audioState.activeSampleId].name
                    }`
                  : t.noTrackSelected}
              </div>
              {activeEntry && (
                <div className="text-[11px] text-slate-300 truncate">
                  {activeEntry.sourceType === 'authentic' ? t.availableLabel : t.simulatedLabel} ·{' '}
                  {activeEntry.sourceAttribution}
                  {activeEntry.sourceLicense ? ` · ${activeEntry.sourceLicense}` : ''}
                </div>
              )}
              {audioState.error && (
                <div className="text-[11px] text-rose-300">{audioState.error}</div>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={!audioState.activeSampleId && !medicalAudio.canReplay()}
                onClick={() => {
                  if (isMuted) onToggleMute();
                  medicalAudio.togglePlayPause();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold cursor-pointer"
              >
                {audioState.isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{audioState.isPaused ? t.resume : t.play}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!medicalAudio.canReplay()}
                onClick={() => {
                  if (isMuted) onToggleMute();
                  medicalAudio.replayLast();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-100 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.replay}</span>
              </button>

              <button
                type="button"
                disabled={!audioState.activeSampleId}
                onClick={() => medicalAudio.stopAll()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-100 font-medium cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{t.stop}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-[11px] text-slate-400 w-10">
              {formatTime(audioState.currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={audioState.duration > 0 ? audioState.duration : 1}
              step={0.1}
              value={audioState.currentTime}
              disabled={!audioState.activeSampleId || audioState.duration <= 0}
              onChange={(e) => medicalAudio.seekTo(Number(e.target.value))}
              aria-label="Audio playback progress"
              className="flex-1 accent-sky-400 cursor-pointer disabled:opacity-40"
            />
            <span className="font-mono-tabular text-[11px] text-slate-400 w-10 text-end">
              {formatTime(audioState.duration)}
            </span>
          </div>
          <div className="sr-only" aria-hidden="true">
            {Math.round(progressPct)}%
          </div>
        </div>

        {/* Sound Cards */}
        <div className="p-5 overflow-y-auto space-y-6">
          {SOUND_GROUPS.map((grp) => (
            <section key={grp.groupKey} className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-1.5">
                {t[grp.groupKey]}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {grp.items.map((sampleId) => {
                  const info = t.sounds[sampleId];
                  const catalog = MEDICAL_SOUND_CATALOG[sampleId];
                  const isCurrent = audioState.activeSampleId === sampleId;
                  const isThisPlaying = isCurrent && audioState.isPlaying;
                  const isThisPaused = isCurrent && audioState.isPaused;

                  const isAuthentic = catalog.sourceType === 'authentic';

                  return (
                    <div
                      key={sampleId}
                      className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'border-sky-600 bg-sky-50/60'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-sm font-semibold text-slate-900">{info.name}</div>
                          {isAuthentic ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t.availableLabel}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 shrink-0">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>{t.simulatedLabel}</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{info.desc}</p>
                        {isAuthentic ? (
                          <div className="text-[11px] text-slate-500">
                            {catalog.sourceAttribution} · {catalog.sourceLicense}
                          </div>
                        ) : (
                          <div className="text-[11px] text-amber-800">
                            {sampleId === 'bowel_absent' ? t.absentSilenceNotice : t.simulatedNotice}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (isMuted) onToggleMute();
                            medicalAudio.togglePlayPause(sampleId);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            isThisPlaying
                              ? 'bg-amber-600 text-white hover:bg-amber-700'
                              : 'bg-sky-700 text-white hover:bg-sky-800'
                          }`}
                        >
                          {isThisPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>{t.pause}</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>{isThisPaused ? t.resume : t.play}</span>
                            </>
                          )}
                        </button>

                        {isCurrent && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (isMuted) onToggleMute();
                                medicalAudio.playSample(sampleId);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-slate-200/80 text-slate-800 hover:bg-slate-300/80 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{t.replay}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => medicalAudio.stopAll()}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-rose-100 text-rose-800 hover:bg-rose-200 cursor-pointer"
                            >
                              <Square className="w-3.5 h-3.5 fill-current" />
                              <span>{t.stop}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
