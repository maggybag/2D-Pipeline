import { renderVideoFrame } from './renderer';
import { soundEngine } from './soundEngine';
import { CLIP_OFFSETS, CLIPS, TOTAL_DURATION } from './storyboard';

export type ExportScope = 'full' | 'current';

export interface ExportProgress {
  fraction: number;
  label: string;
  done: boolean;
  error?: string;
}

export async function exportVideoWebM(opts: {
  canvas: HTMLCanvasElement;
  scope: ExportScope;
  clipIndex: number;
  showCaptions: boolean;
  onProgress: (p: ExportProgress) => void;
  signal: AbortSignal;
}): Promise<void> {
  const { canvas, scope, clipIndex, showCaptions, onProgress, signal } = opts;

  if (typeof MediaRecorder === 'undefined') {
    onProgress({ fraction: 0, label: '', done: true, error: 'Your browser does not support video recording.' });
    return;
  }

  const startClip = scope === 'full' ? 0 : clipIndex;
  const endClip = scope === 'full' ? CLIPS.length - 1 : clipIndex;
  const totalSec =
    scope === 'full'
      ? TOTAL_DURATION
      : CLIPS[clipIndex].duration;

  onProgress({ fraction: 0, label: 'Loading audio clips…', done: false });
  for (let i = startClip; i <= endClip; i++) {
    if (signal.aborted) return;
    await soundEngine.loadClip(i);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onProgress({ fraction: 0, label: '', done: true, error: 'Canvas context unavailable.' });
    return;
  }

  const stream = canvas.captureStream(30);
  const audioTrack = soundEngine.getExportAudioTrack();
  if (audioTrack) stream.addTrack(audioTrack);

  const mimeTypes = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const chosenMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const recorder = new MediaRecorder(stream, {
    mimeType: chosenMime,
    videoBitsPerSecond: 3_500_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let aborted = false;
  const abortHandler = () => {
    aborted = true;
    soundEngine.pauseAll();
    if (recorder.state !== 'inactive') recorder.stop();
  };
  signal.addEventListener('abort', abortHandler);

  recorder.start(250);
  soundEngine.setPlaybackRate(1);

  try {
    let elapsedTotal = 0;

    for (let i = startClip; i <= endClip; i++) {
      if (aborted) break;
      const clip = CLIPS[i];
      const clipStartMs = performance.now();
      let clipEnded = false;
      const firedSfx = new Set<string>();

      void soundEngine.playClipFrom(i, 0, () => {
        clipEnded = true;
      });

      await new Promise<void>((resolve) => {
        const step = () => {
          if (aborted) {
            resolve();
            return;
          }
          const offset = (performance.now() - clipStartMs) / 1000;
          const clampedOffset = Math.min(clip.duration, offset);

          // Trigger SFX cues
          for (const shot of clip.shots) {
            if (shot.sfx && clampedOffset >= shot.start && clampedOffset < shot.end) {
              for (const cue of shot.sfx) {
                const key = `${shot.id}-${cue.at}-${cue.id}`;
                if (!firedSfx.has(key) && clampedOffset >= shot.start + cue.at) {
                  firedSfx.add(key);
                  soundEngine.playSfx(cue.id, cue.volume ?? 0.45);
                }
              }
            }
          }

          renderVideoFrame(ctx, {
            clipIndex: i,
            offsetSec: clampedOffset,
            globalTimeSec: CLIP_OFFSETS[i] + clampedOffset,
            voiceAmp: soundEngine.getVoiceAmplitude(),
            showCaptions,
          });

          const progressSec = elapsedTotal + clampedOffset;
          onProgress({
            fraction: Math.min(0.99, progressSec / Math.max(0.1, totalSec)),
            label: `Recording ${clip.title} (${Math.round((progressSec / Math.max(0.1, totalSec)) * 100)}%)`,
            done: false,
          });

          if (clipEnded || offset >= clip.duration + 0.08) {
            elapsedTotal += clip.duration;
            resolve();
            return;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
  } finally {
    soundEngine.pauseAll();
    signal.removeEventListener('abort', abortHandler);
  }

  if (aborted) {
    onProgress({ fraction: 0, label: 'Cancelled', done: true });
    return;
  }

  await new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
    if (recorder.state !== 'inactive') recorder.stop();
    else resolve();
  });

  const blob = new Blob(chunks, { type: chosenMime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    scope === 'full'
      ? 'Momo-14-Days-No-Favors-Full-Episode.webm'
      : `Momo-No-Favors-Clip-${clipIndex + 1}.webm`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);

  onProgress({ fraction: 1, label: 'Download ready!', done: true });
}
