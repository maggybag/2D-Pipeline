import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Download,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { exportVideoWebM, ExportProgress, ExportScope } from './video/exporter';
import { CANVAS_H, CANVAS_W, renderPosterFrame, renderVideoFrame } from './video/renderer';
import { soundEngine } from './video/soundEngine';
import {
  CHAPTERS,
  CLIP_OFFSETS,
  CLIPS,
  globalToClip,
  LOFI_TRACKS,
  TOTAL_DURATION,
} from './video/storyboard';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theaterRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [globalSec, setGlobalSec] = useState(0);
  const [clipIndex, setClipIndex] = useState(0);
  const [loadedClips, setLoadedClips] = useState<number[]>([]);
  const [isLoadingClip, setIsLoadingClip] = useState(false);

  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [musicOn, setMusicOn] = useState(true);
  const [musicVol, setMusicVol] = useState(0.34);
  const [sfxOn, setSfxOn] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportScope, setExportScope] = useState<ExportScope>('current');
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  // Live playback refs (zero React render lag in animation loop)
  const playStateRef = useRef({
    playing: false,
    hasStarted: false,
    clipIndex: 0,
    offsetSec: 0,
    lastFrameMs: 0,
    speed: 1,
    captionsOn: true,
    firedSfx: new Set<string>(),
    advancing: false,
  });

  useEffect(() => {
    playStateRef.current.speed = speed;
    soundEngine.setPlaybackRate(speed);
  }, [speed]);

  useEffect(() => {
    playStateRef.current.captionsOn = captionsOn;
  }, [captionsOn]);

  useEffect(() => {
    soundEngine.setLoadListener((loaded) => setLoadedClips(loaded));
    soundEngine.prefetchAllInBackground();
    return () => {
      soundEngine.pauseAll();
      exportAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const currentClip = CLIPS[clipIndex] || CLIPS[0];
  const currentTrack = LOFI_TRACKS[currentClip.trackId];

  const activeChapterIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (globalSec >= CHAPTERS[i].globalSec - 0.5) idx = i;
    }
    return idx;
  }, [globalSec]);

  const startClipAt = useCallback(async (cIdx: number, offsetSec: number) => {
    const st = playStateRef.current;
    st.clipIndex = cIdx;
    st.offsetSec = offsetSec;
    st.firedSfx.clear();
    st.advancing = true;
    setClipIndex(cIdx);
    setGlobalSec(CLIP_OFFSETS[cIdx] + offsetSec);
    setIsLoadingClip(!soundEngine.isClipLoaded(cIdx));

    const ok = await soundEngine.playClipFrom(cIdx, offsetSec, () => {
      if (!playStateRef.current.playing) return;
      if (cIdx + 1 < CLIPS.length) {
        void startClipAt(cIdx + 1, 0);
      } else {
        playStateRef.current.playing = false;
        soundEngine.pauseAll();
        setIsPlaying(false);
        setGlobalSec(TOTAL_DURATION);
      }
    });

    setIsLoadingClip(false);
    st.advancing = false;
    st.lastFrameMs = performance.now();
    if (!ok) {
      st.playing = false;
      setIsPlaying(false);
    }
  }, []);

  const togglePlay = useCallback(async () => {
    if (exportProgress && !exportProgress.done) return;
    const st = playStateRef.current;
    if (st.playing) {
      st.playing = false;
      soundEngine.pauseAll();
      setIsPlaying(false);
      return;
    }
    soundEngine.ensureContext();
    const restart = !st.hasStarted || globalSec >= TOTAL_DURATION - 0.3;
    const targetClip = restart ? 0 : st.clipIndex;
    const targetOffset = restart ? 0 : st.offsetSec;
    st.hasStarted = true;
    st.playing = true;
    setHasStarted(true);
    setIsPlaying(true);
    await startClipAt(targetClip, targetOffset);
  }, [exportProgress, globalSec, startClipAt]);

  const seekToGlobal = useCallback(
    async (sec: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_DURATION - 0.05, sec));
      const { clipIndex: targetClip, offsetSec } = globalToClip(clamped);
      const st = playStateRef.current;
      st.hasStarted = true;
      st.clipIndex = targetClip;
      st.offsetSec = offsetSec;
      st.firedSfx.clear();
      setHasStarted(true);
      setClipIndex(targetClip);
      setGlobalSec(clamped);

      if (st.playing) {
        await startClipAt(targetClip, offsetSec);
      } else {
        soundEngine.setTrack(CLIPS[targetClip].trackId);
      }
    },
    [startClipAt]
  );

  const handleRestart = useCallback(() => {
    void seekToGlobal(0);
    if (!playStateRef.current.playing) {
      void togglePlay();
    }
  }, [seekToGlobal, togglePlay]);

  const jumpChapter = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(CHAPTERS.length - 1, activeChapterIndex + delta));
      void seekToGlobal(CHAPTERS[next].globalSec);
    },
    [activeChapterIndex, seekToGlobal]
  );

  // Main 60fps canvas animation loop
  useEffect(() => {
    let raf = 0;
    let lastUiSync = 0;

    const loop = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const st = playStateRef.current;

      if (ctx && !(exportProgress && !exportProgress.done)) {
        if (!st.hasStarted) {
          renderPosterFrame(ctx, now / 1000);
        } else {
          if (st.playing && !st.advancing) {
            const clip = CLIPS[st.clipIndex];
            const audioTime = soundEngine.getCurrentClipTime();
            if (audioTime !== null) {
              st.offsetSec = Math.min(clip.duration, audioTime);
            } else {
              const dt = st.lastFrameMs ? Math.min(0.1, (now - st.lastFrameMs) / 1000) : 0;
              st.offsetSec = Math.min(clip.duration, st.offsetSec + dt * st.speed);
            }

            // Fire SFX cues precisely on timestamp
            for (const shot of clip.shots) {
              if (shot.sfx && st.offsetSec >= shot.start && st.offsetSec < shot.end) {
                for (const cue of shot.sfx) {
                  const key = `${shot.id}-${cue.at}-${cue.id}`;
                  if (!st.firedSfx.has(key) && st.offsetSec >= shot.start + cue.at) {
                    st.firedSfx.add(key);
                    soundEngine.playSfx(cue.id, cue.volume ?? 0.45);
                  }
                }
              }
            }

            if (now - lastUiSync > 120) {
              lastUiSync = now;
              setGlobalSec(CLIP_OFFSETS[st.clipIndex] + st.offsetSec);
            }
          }
          st.lastFrameMs = now;

          renderVideoFrame(ctx, {
            clipIndex: st.clipIndex,
            offsetSec: st.offsetSec,
            globalTimeSec: CLIP_OFFSETS[st.clipIndex] + st.offsetSec,
            voiceAmp: soundEngine.getVoiceAmplitude(),
            showCaptions: st.captionsOn,
          });
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [exportProgress]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        void togglePlay();
      } else if (e.code === 'ArrowRight') {
        void seekToGlobal(globalSec + 10);
      } else if (e.code === 'ArrowLeft') {
        void seekToGlobal(globalSec - 10);
      } else if (e.key === 'c' || e.key === 'C') {
        setCaptionsOn((v) => !v);
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((v) => {
          soundEngine.setMuted(!v);
          return !v;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [globalSec, seekToGlobal, togglePlay]);

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = timelineRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    void seekToGlobal(frac * TOTAL_DURATION);
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await theaterRef.current?.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const startExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (playStateRef.current.playing) {
      playStateRef.current.playing = false;
      soundEngine.pauseAll();
      setIsPlaying(false);
    }
    const controller = new AbortController();
    exportAbortRef.current = controller;
    setExportProgress({ fraction: 0, label: 'Preparing export…', done: false });

    await exportVideoWebM({
      canvas,
      scope: exportScope,
      clipIndex,
      showCaptions: captionsOn,
      onProgress: (p) => setExportProgress(p),
      signal: controller.signal,
    });
  };

  const progressPct = Math.min(100, (globalSec / TOTAL_DURATION) * 100);
  const loadedPct = Math.min(100, (loadedClips.length / CLIPS.length) * 100);

  return (
    <div className="min-h-screen bg-[#1E1017] text-[#FFF7F2] flex flex-col">
      {/* Minimal Episode Header */}
      <header className="w-full max-w-[1280px] mx-auto px-5 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#D85A8B] flex items-center justify-center shrink-0 shadow-md shadow-[#D85A8B]/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#FFF7F2] truncate">
              I Stopped Doing Favors for 14 Days
            </h1>
            <p className="text-xs text-[#E3BCCB] truncate">
              Look Who Switched Up • Momo, Tori, Becca &amp; Claire • {formatTime(TOTAL_DURATION)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2F1A24] border border-[#4D2C3C] text-xs text-[#F4DCE5]">
            <Music className="w-3.5 h-3.5" style={{ color: currentTrack.accent }} />
            <span className="font-medium">{currentTrack.title}</span>
            <span className="text-[#B88B9D]">• {currentTrack.mood}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setExportProgress(null);
              setExportOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#D85A8B] hover:bg-[#E46B9A] text-white text-sm font-semibold transition-colors shadow-md shadow-[#D85A8B]/20"
          >
            <Download className="w-4 h-4" />
            <span>Download Video</span>
          </button>
        </div>
      </header>

      {/* Main 16:9 Cinema Player */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 pb-8 flex flex-col gap-4">
        <div
          ref={theaterRef}
          className="relative rounded-2xl overflow-hidden bg-[#2A1520] border border-[#4B2938] shadow-2xl shadow-black/45 flex flex-col"
        >
          {/* 16:9 Video Canvas */}
          <div
            className="relative w-full aspect-video bg-[#FFF6F2] cursor-pointer select-none"
            onClick={() => void togglePlay()}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full h-full block"
            />

            {/* Centered Play Overlay before first play */}
            {!hasStarted && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#2A121D]/18 transition-opacity">
                <div className="group flex flex-col items-center gap-3">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#D85A8B] border-4 border-[#FFF9F4] flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform">
                    <Play className="w-9 h-9 sm:w-10 sm:h-10 text-white fill-white ml-1" />
                  </div>
                  <span className="px-4 py-1.5 rounded-full bg-[#2A121D]/80 text-[#FFF7F2] text-xs font-semibold tracking-wide backdrop-blur-sm">
                    WATCH FULL EPISODE • {formatTime(TOTAL_DURATION)}
                  </span>
                </div>
              </div>
            )}

            {/* Loading spinner when seeking into an uncached clip */}
            {isLoadingClip && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                <div className="px-4 py-2 rounded-full bg-[#2A121D]/90 text-[#FFF7F2] text-xs font-semibold flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-[#F3CBD3] border-t-transparent rounded-full animate-spin" />
                  Loading audio…
                </div>
              </div>
            )}
          </div>

          {/* Transport Controls Bar */}
          <div className="bg-[#23121B]/95 border-t border-[#452635] px-4 py-3 flex flex-col gap-2.5">
            {/* Scrubber Timeline */}
            <div
              ref={timelineRef}
              onClick={handleTimelineClick}
              className="relative h-3 flex items-center cursor-pointer group"
              title="Click to jump anywhere in the video"
            >
              <div className="w-full h-1.5 rounded-full bg-[#442836] overflow-hidden relative">
                {/* Prefetch indicator */}
                <div
                  className="absolute inset-y-0 left-0 bg-[#6A4053]/60 transition-all duration-300"
                  style={{ width: `${loadedPct}%` }}
                />
                {/* Playback progress */}
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#E885AA] to-[#FDE49B]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Chapter tick marks */}
              {CHAPTERS.slice(1).map((ch) => (
                <div
                  key={ch.id}
                  className="absolute top-1/2 -translate-y-1/2 w-[2px] h-2.5 bg-[#FFF7F2]/40 pointer-events-none"
                  style={{ left: `${(ch.globalSec / TOTAL_DURATION) * 100}%` }}
                />
              ))}

              {/* Scrubber knob */}
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#FFF7F2] border-2 border-[#D85A8B] shadow-md group-hover:scale-125 transition-transform"
                style={{ left: `${progressPct}%` }}
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  className="w-9 h-9 rounded-xl bg-[#D85A8B] hover:bg-[#E46B9A] text-white flex items-center justify-center transition-colors"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="p-2 rounded-lg text-[#E6C5D3] hover:text-white hover:bg-[#3A202D] transition-colors"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpChapter(-1)}
                  className="p-2 rounded-lg text-[#E6C5D3] hover:text-white hover:bg-[#3A202D] transition-colors"
                  title="Previous chapter"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpChapter(1)}
                  className="p-2 rounded-lg text-[#E6C5D3] hover:text-white hover:bg-[#3A202D] transition-colors"
                  title="Next chapter"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                <span className="ml-1 font-mono text-xs sm:text-sm text-[#FFF7F2] tabular-nums">
                  {formatTime(globalSec)}
                  <span className="text-[#9E7587]"> / {formatTime(TOTAL_DURATION)}</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Volume */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    soundEngine.setMuted(next);
                  }}
                  className="p-2 rounded-lg text-[#E6C5D3] hover:text-white hover:bg-[#3A202D] transition-colors"
                  title={muted ? 'Unmute' : 'Mute'}
                >
                  {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    setMuted(v === 0);
                    soundEngine.setMuted(v === 0);
                    soundEngine.setVolume(v);
                  }}
                  className="hidden sm:block w-16 accent-[#D85A8B]"
                  aria-label="Volume"
                />

                {/* Music toggle & volume slider */}
                <div className="flex items-center gap-1 rounded-lg bg-[#2E1924] px-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !musicOn;
                      setMusicOn(next);
                      soundEngine.setMusicEnabled(next);
                    }}
                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                      musicOn ? 'bg-[#3C2230] text-[#FDE49B]' : 'text-[#8F6B7B] hover:bg-[#331C27]'
                    }`}
                    title="Toggle background music"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Music</span>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.02}
                    value={musicOn ? musicVol : 0}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setMusicVol(v);
                      const enabled = v > 0;
                      setMusicOn(enabled);
                      soundEngine.setMusicEnabled(enabled);
                      soundEngine.setMusicVolume(v);
                    }}
                    className="hidden lg:block w-14 accent-[#FDE49B]"
                    aria-label="Music volume"
                    title={`Music level: ${Math.round(musicVol * 100)}%`}
                  />
                </div>

                {/* SFX toggle */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !sfxOn;
                    setSfxOn(next);
                    soundEngine.setSfxEnabled(next);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    sfxOn ? 'bg-[#3C2230] text-[#B8E6C3]' : 'text-[#8F6B7B] hover:bg-[#331C27]'
                  }`}
                  title="Toggle sound effects"
                >
                  SFX
                </button>

                {/* Captions toggle */}
                <button
                  type="button"
                  onClick={() => setCaptionsOn((v) => !v)}
                  className={`p-2 rounded-lg transition-colors ${
                    captionsOn ? 'bg-[#3C2230] text-[#F3CBD3]' : 'text-[#8F6B7B] hover:bg-[#331C27]'
                  }`}
                  title="Toggle captions (C)"
                >
                  <Captions className="w-4 h-4" />
                </button>

                {/* Speed */}
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
                  className="px-2.5 py-1.5 rounded-lg bg-[#331C27] hover:bg-[#442434] text-xs font-mono font-semibold text-[#FFF7F2] transition-colors min-w-[46px]"
                  title="Playback speed"
                >
                  {speed}×
                </button>

                {/* Fullscreen */}
                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="p-2 rounded-lg text-[#E6C5D3] hover:text-white hover:bg-[#3A202D] transition-colors"
                  title="Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Chapters Jump Rail */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-[#C99EAE] px-1">
            <span className="font-semibold uppercase tracking-wider">Chapters</span>
            <span>
              Now playing: <strong className="text-[#FFF7F2]">{CHAPTERS[activeChapterIndex]?.label}</strong>
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === activeChapterIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => void seekToGlobal(ch.globalSec)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#3C202E] border-[#F09BB9] text-[#FFF7F2] shadow-md'
                      : 'bg-[#281620] border-[#422534] text-[#D7B2C1] hover:border-[#6D4155] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: ch.accent }}
                    />
                    <span className="text-xs font-semibold whitespace-nowrap">{ch.shortLabel}</span>
                    <span className="text-[11px] font-mono text-[#A88293] tabular-nums">
                      {formatTime(ch.globalSec)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Download Video (.webm) Modal */}
      {exportOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#2A1621] border border-[#543043] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-[#FFF7F2]">Download Video (.webm)</h2>
              <button
                type="button"
                onClick={() => {
                  exportAbortRef.current?.abort();
                  setExportOpen(false);
                  setExportProgress(null);
                }}
                className="p-1.5 rounded-lg text-[#C99EAE] hover:text-white hover:bg-[#3E2231]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#DCBCC9] mb-4">
              Records the animation canvas with your voiceover, lofi music, and SFX into a downloadable WebM video file in real time.
            </p>

            <div className="flex flex-col gap-2 mb-5">
              <button
                type="button"
                disabled={Boolean(exportProgress && !exportProgress.done)}
                onClick={() => setExportScope('current')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  exportScope === 'current'
                    ? 'bg-[#3D2231] border-[#E885AA] text-white'
                    : 'bg-[#23121B] border-[#442836] text-[#C9A6B5]'
                }`}
              >
                <div className="text-sm font-semibold">Current Clip: {currentClip.title}</div>
                <div className="text-xs text-[#B88F9F]">~{formatTime(currentClip.duration)} recording time</div>
              </button>
              <button
                type="button"
                disabled={Boolean(exportProgress && !exportProgress.done)}
                onClick={() => setExportScope('full')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  exportScope === 'full'
                    ? 'bg-[#3D2231] border-[#E885AA] text-white'
                    : 'bg-[#23121B] border-[#442836] text-[#C9A6B5]'
                }`}
              >
                <div className="text-sm font-semibold">Full Episode (All {CLIPS.length} Clips)</div>
                <div className="text-xs text-[#B88F9F]">~{formatTime(TOTAL_DURATION)} real-time export</div>
              </button>
            </div>

            {exportProgress && (
              <div className="mb-4">
                <div className="w-full h-2.5 rounded-full bg-[#442836] overflow-hidden mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-[#D85A8B] to-[#FDE49B] transition-all duration-150"
                    style={{ width: `${Math.round(exportProgress.fraction * 100)}%` }}
                  />
                </div>
                <p className={`text-xs ${exportProgress.error ? 'text-rose-300' : 'text-[#E6C5D3]'}`}>
                  {exportProgress.error || exportProgress.label}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2">
              {exportProgress && !exportProgress.done ? (
                <button
                  type="button"
                  onClick={() => exportAbortRef.current?.abort()}
                  className="px-4 py-2 rounded-xl bg-[#4A2938] hover:bg-[#5E3548] text-white text-sm font-semibold"
                >
                  Cancel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startExport()}
                  className="px-5 py-2 rounded-xl bg-[#D85A8B] hover:bg-[#E46B9A] text-white text-sm font-semibold flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Start Recording
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
