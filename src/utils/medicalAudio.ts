import {
  AnatomicalZoneId,
  BowelSoundType,
  PercussionSoundType,
  VascularSoundType,
} from '../types/clinical';

export type SoundSampleId =
  | 'bowel_normal'
  | 'bowel_hyperactive'
  | 'bowel_hypoactive'
  | 'bowel_absent'
  | 'vasc_aortic'
  | 'vasc_renal'
  | 'vasc_iliac'
  | 'vasc_femoral'
  | 'vasc_reference_arterial'
  | 'perc_tympany'
  | 'perc_dullness'
  | 'perc_hyperresonance'
  | 'perc_stomach'
  | 'perc_intestines'
  | 'perc_liver'
  | 'perc_spleen';

export interface SoundCatalogEntry {
  id: SoundSampleId;
  category: 'bowel' | 'vascular' | 'percussion' | 'percussion_area';
  sourceType: 'authentic' | 'simulated';
  isAvailable: boolean;
  audioUrl: string;
  sourceAttribution: string;
  sourceLicense?: string;
}

export const MEDICAL_SOUND_CATALOG: Record<SoundSampleId, SoundCatalogEntry> = {
  bowel_normal: {
    id: 'bowel_normal',
    category: 'bowel',
    sourceType: 'authentic',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/bowel_normal.mp3`,
    sourceAttribution: 'Wikimedia Commons (File:Borborigmos.wav)',
    sourceLicense: 'CC BY-SA 4.0',
  },
  bowel_hyperactive: {
    id: 'bowel_hyperactive',
    category: 'bowel',
    sourceType: 'authentic',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/bowel_hyperactive.mp3`,
    sourceAttribution: 'James Heilman, MD — Wikimedia Commons (SBOOgg)',
    sourceLicense: 'CC BY-SA 3.0',
  },
  bowel_hypoactive: {
    id: 'bowel_hypoactive',
    category: 'bowel',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/bowel_hypoactive.mp3`,
    sourceAttribution: 'Simulated educational acoustic model (not an authentic clinical recording)',
  },
  bowel_absent: {
    id: 'bowel_absent',
    category: 'bowel',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/bowel_absent.mp3`,
    sourceAttribution: 'Simulated stethoscope skin-contact silence model (not an authentic clinical recording)',
  },
  vasc_aortic: {
    id: 'vasc_aortic',
    category: 'vascular',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/vasc_aortic.mp3`,
    sourceAttribution: 'Simulated educational acoustic model (not an authentic clinical recording)',
  },
  vasc_renal: {
    id: 'vasc_renal',
    category: 'vascular',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/vasc_renal.mp3`,
    sourceAttribution: 'Simulated educational acoustic model (not an authentic clinical recording)',
  },
  vasc_iliac: {
    id: 'vasc_iliac',
    category: 'vascular',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/vasc_iliac.mp3`,
    sourceAttribution: 'Simulated educational acoustic model (not an authentic clinical recording)',
  },
  vasc_femoral: {
    id: 'vasc_femoral',
    category: 'vascular',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/vasc_femoral.mp3`,
    sourceAttribution: 'Simulated educational acoustic model (not an authentic clinical recording)',
  },
  vasc_reference_arterial: {
    id: 'vasc_reference_arterial',
    category: 'vascular',
    sourceType: 'authentic',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/vasc_arterial_bruit_ref.mp3`,
    sourceAttribution: 'James Heilman, MD — Wikimedia Commons (Carotid Stenosis Bruit)',
    sourceLicense: 'CC BY-SA 3.0',
  },
  perc_tympany: {
    id: 'perc_tympany',
    category: 'percussion',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_tympany.mp3`,
    sourceAttribution: 'Simulated pleximeter percussion model (not an authentic clinical recording)',
  },
  perc_dullness: {
    id: 'perc_dullness',
    category: 'percussion',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_dullness.mp3`,
    sourceAttribution: 'Simulated pleximeter percussion model (not an authentic clinical recording)',
  },
  perc_hyperresonance: {
    id: 'perc_hyperresonance',
    category: 'percussion',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_hyperresonance.mp3`,
    sourceAttribution: 'Simulated pleximeter percussion model (not an authentic clinical recording)',
  },
  perc_stomach: {
    id: 'perc_stomach',
    category: 'percussion_area',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_stomach.mp3`,
    sourceAttribution: 'Simulated gastric bubble percussion model (not an authentic clinical recording)',
  },
  perc_intestines: {
    id: 'perc_intestines',
    category: 'percussion_area',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_intestines.mp3`,
    sourceAttribution: 'Simulated bowel loop percussion model (not an authentic clinical recording)',
  },
  perc_liver: {
    id: 'perc_liver',
    category: 'percussion_area',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_liver.mp3`,
    sourceAttribution: 'Simulated hepatic border percussion model (not an authentic clinical recording)',
  },
  perc_spleen: {
    id: 'perc_spleen',
    category: 'percussion_area',
    sourceType: 'simulated',
    isAvailable: true,
    audioUrl: `${import.meta.env.BASE_URL}audio/perc_spleen.mp3`,
    sourceAttribution: 'Simulated splenic area percussion model (not an authentic clinical recording)',
  },
};

export interface AudioPlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  activeSampleId: SoundSampleId | null;
  unavailableSampleId: SoundSampleId | null;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  error: string | null;
}

type AudioListener = (state: AudioPlaybackState) => void;

/**
 * Playable medical audio manager using HTML5 Audio for authentic recordings
 * and physical acoustic models where clinical recordings are unavailable.
 */
class MedicalAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private activeSampleId: SoundSampleId | null = null;
  private unavailableSampleId: SoundSampleId | null = null;
  private isPlaying = false;
  private isPaused = false;
  private currentTime = 0;
  private duration = 0;
  private volume = 0.85;
  private isMuted = false;
  private error: string | null = null;
  private lastPlayableSampleId: SoundSampleId | null = null;
  private listeners = new Set<AudioListener>();

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const el = new Audio();
      el.preload = 'auto';
      el.volume = this.isMuted ? 0 : this.volume;

      el.addEventListener('loadedmetadata', () => {
        this.duration = Number.isFinite(el.duration) ? el.duration : 0;
        this.emitState();
      });

      el.addEventListener('timeupdate', () => {
        this.currentTime = el.currentTime || 0;
        if (Number.isFinite(el.duration)) this.duration = el.duration;
        this.emitState();
      });

      el.addEventListener('play', () => {
        this.isPlaying = true;
        this.isPaused = false;
        this.error = null;
        this.emitState();
      });

      el.addEventListener('pause', () => {
        this.isPlaying = false;
        this.isPaused = el.currentTime > 0 && !el.ended;
        this.emitState();
      });

      el.addEventListener('ended', () => {
        this.isPlaying = false;
        this.isPaused = false;
        this.currentTime = 0;
        this.emitState();
      });

      el.addEventListener('error', () => {
        this.isPlaying = false;
        this.isPaused = false;
        this.error = 'Unable to load clinical audio file.';
        this.emitState();
      });

      this.audioEl = el;
    }
    return this.audioEl;
  }

  private getSnapshot(): AudioPlaybackState {
    return {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      activeSampleId: this.activeSampleId,
      unavailableSampleId: this.unavailableSampleId,
      currentTime: this.currentTime,
      duration: this.duration,
      volume: this.volume,
      isMuted: this.isMuted,
      error: this.error,
    };
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitState() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
    } else if (this.volume === 0) {
      this.isMuted = true;
    }
    if (this.audioEl) {
      this.audioEl.volume = this.isMuted ? 0 : this.volume;
    }
    this.emitState();
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.audioEl) {
      this.audioEl.volume = muted ? 0 : this.volume;
    }
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.emitState();
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public playSample(sampleId: SoundSampleId): boolean {
    const entry = MEDICAL_SOUND_CATALOG[sampleId];
    this.error = null;

    if (!entry || !entry.isAvailable || !entry.audioUrl) {
      this.stopPlaybackOnly();
      this.activeSampleId = null;
      this.unavailableSampleId = sampleId;
      this.emitState();
      return false;
    }

    const el = this.ensureAudioElement();
    if (!el) return false;

    this.unavailableSampleId = null;
    this.activeSampleId = sampleId;
    this.lastPlayableSampleId = sampleId;

    const targetSrc = entry.audioUrl;
    const currentPath = el.getAttribute('src');
    if (currentPath !== targetSrc) {
      el.src = targetSrc;
      el.load();
    }
    el.currentTime = 0;
    el.volume = this.isMuted ? 0 : this.volume;

    el.play().catch(() => {
      this.isPlaying = false;
      this.isPaused = false;
      this.error = 'Playback blocked by browser — press Play to listen.';
      this.emitState();
    });

    this.emitState();
    return true;
  }

  public togglePlayPause(sampleId?: SoundSampleId) {
    if (sampleId && sampleId !== this.activeSampleId) {
      this.playSample(sampleId);
      return;
    }
    const el = this.audioEl;
    if (!el || !this.activeSampleId) {
      if (this.lastPlayableSampleId) this.playSample(this.lastPlayableSampleId);
      return;
    }
    if (el.paused) {
      el.volume = this.isMuted ? 0 : this.volume;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  public replayLast() {
    const target = this.activeSampleId || this.lastPlayableSampleId;
    if (target) {
      this.playSample(target);
    }
  }

  public canReplay(): boolean {
    return (this.activeSampleId || this.lastPlayableSampleId) !== null;
  }

  public seekTo(seconds: number) {
    if (!this.audioEl || !Number.isFinite(seconds)) return;
    const clamped = Math.max(0, Math.min(this.duration || 0, seconds));
    this.audioEl.currentTime = clamped;
    this.currentTime = clamped;
    this.emitState();
  }

  private stopPlaybackOnly() {
    if (this.audioEl) {
      this.audioEl.pause();
      try {
        this.audioEl.currentTime = 0;
      } catch {
        // ignore if audio not ready
      }
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.currentTime = 0;
  }

  public stopAll() {
    this.stopPlaybackOnly();
    this.activeSampleId = null;
    this.unavailableSampleId = null;
    this.error = null;
    this.emitState();
  }

  public playBowelSound(type: BowelSoundType): {
    played: boolean;
    sampleId: SoundSampleId;
    sourceType: 'authentic' | 'simulated';
  } {
    const sampleMap: Record<BowelSoundType, SoundSampleId> = {
      normal: 'bowel_normal',
      hyperactive: 'bowel_hyperactive',
      hypoactive: 'bowel_hypoactive',
      absent: 'bowel_absent',
    };
    const sampleId = sampleMap[type];
    const played = this.playSample(sampleId);
    return {
      played,
      sampleId,
      sourceType: MEDICAL_SOUND_CATALOG[sampleId].sourceType,
    };
  }

  /**
   * Plays turbulent bruit audio when the landmark has a clinical bruit,
   * or plays quiet stethoscope contact floor when blood flow is normal (no bruit).
   */
  public playVascularSiteAudio(
    site: 'AORTIC' | 'R_RENAL' | 'L_RENAL' | 'R_ILIAC_VASC' | 'L_ILIAC_VASC' | 'R_FEMORAL' | 'L_FEMORAL',
    type: VascularSoundType
  ): {
    played: boolean;
    sampleId: SoundSampleId;
    hasBruit: boolean;
    sourceType: 'authentic' | 'simulated';
  } {
    if (type === 'none') {
      const played = this.playSample('bowel_absent');
      return {
        played,
        sampleId: 'bowel_absent',
        hasBruit: false,
        sourceType: 'simulated',
      };
    }

    let sampleId: SoundSampleId = 'vasc_aortic';
    if (site === 'R_RENAL' || site === 'L_RENAL') sampleId = 'vasc_renal';
    else if (site === 'R_ILIAC_VASC' || site === 'L_ILIAC_VASC') sampleId = 'vasc_iliac';
    else if (site === 'R_FEMORAL' || site === 'L_FEMORAL') sampleId = 'vasc_femoral';

    const played = this.playSample(sampleId);
    return {
      played,
      sampleId,
      hasBruit: true,
      sourceType: MEDICAL_SOUND_CATALOG[sampleId].sourceType,
    };
  }

  /**
   * Selects the region-appropriate abdominal percussion sound (liver, spleen, stomach, intestines)
   * or core percussion note (tympany, dullness, hyperresonance).
   */
  public playPercussionAudio(
    type: PercussionSoundType,
    zone?: AnatomicalZoneId
  ): {
    played: boolean;
    sampleId: SoundSampleId;
    sourceType: 'authentic' | 'simulated';
  } {
    let sampleId: SoundSampleId = 'perc_tympany';

    if (zone === 'LIVER_SPAN') {
      sampleId = 'perc_liver';
    } else if (type === 'hyperresonance') {
      sampleId = 'perc_hyperresonance';
    } else if (type === 'dullness') {
      if (zone === 'RUQ' || zone === 'R_HYPOCHONDRIAC') sampleId = 'perc_liver';
      else if (zone === 'LUQ' || zone === 'L_HYPOCHONDRIAC') sampleId = 'perc_spleen';
      else sampleId = 'perc_dullness';
    } else {
      // Normal tympany mapped to stomach (Traube's space / LUQ) vs intestines
      if (zone === 'LUQ' || zone === 'L_HYPOCHONDRIAC') sampleId = 'perc_stomach';
      else if (
        zone === 'RLQ' ||
        zone === 'LLQ' ||
        zone === 'UMBILICAL' ||
        zone === 'R_ILIAC' ||
        zone === 'L_ILIAC' ||
        zone === 'R_LUMBAR' ||
        zone === 'L_LUMBAR'
      ) {
        sampleId = 'perc_intestines';
      } else {
        sampleId = 'perc_tympany';
      }
    }

    const played = this.playSample(sampleId);
    return {
      played,
      sampleId,
      sourceType: MEDICAL_SOUND_CATALOG[sampleId].sourceType,
    };
  }

  public speakPatientLine(
    text: string | null,
    sex: 'Female' | 'Male',
    urgency: 'calm' | 'pain',
    lang: 'en' | 'ar' = 'en'
  ) {
    if (!text || this.isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(lang === 'ar' ? 'ar' : 'en')
      );
      if (matchingVoice) utterance.voice = matchingVoice;
      utterance.rate = urgency === 'pain' ? 1.06 : 0.96;
      utterance.pitch =
        sex === 'Female'
          ? urgency === 'pain'
            ? 1.25
            : 1.1
          : urgency === 'pain'
          ? 0.98
          : 0.86;
      utterance.volume = Math.min(1, Math.max(0.15, this.volume));
      window.speechSynthesis.speak(utterance);
    } catch {
      // graceful no-op if speech synthesis unavailable
    }
  }
}

export const medicalAudio = new MedicalAudioEngine();
