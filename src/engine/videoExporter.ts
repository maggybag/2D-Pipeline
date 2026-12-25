import type { EpisodeData } from '../types/story';
import { audioEngine } from './audioEngine';
import { renderStoryFrame, STAGE_H, STAGE_W } from './drawScene';

export interface ExportProgress {
  percent: number;
  sceneIndex: number;
  totalScenes: number;
  statusText: string;
}

/**
 * Renders the full episode at 1280×720 / 30fps onto an offscreen canvas while
 * combining the live Web Audio bus (music + SFX + Gemini TTS voices) into a
 * genuine downloadable .webm video file!
 */
export async function exportEpisodeToWebm(
  episode: EpisodeData,
  onProgress: (p: ExportProgress) => void,
  signal: AbortSignal
): Promise<Blob> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize export canvas.');

  audioEngine.ensureContext();
  const canvasStream = canvas.captureStream(30);
  const audioTrack = audioEngine.getExportAudioTrack();
  const combinedTracks = [...canvasStream.getVideoTracks()];
  if (audioTrack) combinedTracks.push(audioTrack);
  const combinedStream = new MediaStream(combinedTracks);

  const mimeCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const selectedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  const recorder = new MediaRecorder(
    combinedStream,
    selectedMime ? { mimeType: selectedMime, videoBitsPerSecond: 4_500_000 } : undefined
  );

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: selectedMime || 'video/webm' }));
    };
    recorder.onerror = () => reject(new Error('MediaRecorder encountered an error during export.'));
  });

  const totalDuration = episode.scenes.reduce((acc, s) => acc + Math.max(1.5, s.durationSec), 0);
  let elapsedBefore = 0;

  audioEngine.startMusic();
  recorder.start(150);

  try {
    for (let i = 0; i < episode.scenes.length; i++) {
      if (signal.aborted) {
        recorder.stop();
        audioEngine.stopAll();
        throw new Error('Export cancelled.');
      }
      const scene = episode.scenes[i];
      const dur = Math.max(1.5, scene.durationSec);

      onProgress({
        percent: Math.round((elapsedBefore / Math.max(0.1, totalDuration)) * 100),
        sceneIndex: i,
        totalScenes: episode.scenes.length,
        statusText: `Recording scene ${i + 1} of ${episode.scenes.length}: ${scene.title}`,
      });

      audioEngine.playSfx(scene.sfx);
      if (scene.voiceAudioBase64) {
        void audioEngine.playVoiceBase64(`${episode.id}-${scene.id}`, scene.voiceAudioBase64);
      }

      const sceneStart = performance.now();
      await new Promise<void>((resolve) => {
        const tick = () => {
          if (signal.aborted) {
            resolve();
            return;
          }
          const sec = (performance.now() - sceneStart) / 1000;
          const progress = Math.min(1, sec / dur);
          const globalTime = elapsedBefore + sec;
          const amp = scene.voiceAudioBase64
            ? audioEngine.getVoiceAmplitude()
            : Math.abs(Math.sin(globalTime * 11)) * 0.55;

          renderStoryFrame(ctx, {
            episode,
            scene,
            sceneProgress: progress,
            globalTime,
            talkAmount: amp,
          });

          const totalPct = Math.min(
            99,
            Math.round(((elapsedBefore + sec) / Math.max(0.1, totalDuration)) * 100)
          );
          onProgress({
            percent: totalPct,
            sceneIndex: i,
            totalScenes: episode.scenes.length,
            statusText: `Recording scene ${i + 1} of ${episode.scenes.length}: ${scene.title}`,
          });

          if (sec >= dur) {
            resolve();
          } else {
            window.requestAnimationFrame(tick);
          }
        };
        window.requestAnimationFrame(tick);
      });

      elapsedBefore += dur;
    }
  } finally {
    audioEngine.stopAll();
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
  }

  onProgress({
    percent: 100,
    sceneIndex: episode.scenes.length - 1,
    totalScenes: episode.scenes.length,
    statusText: 'Finalizing video file…',
  });

  return stopPromise;
}
