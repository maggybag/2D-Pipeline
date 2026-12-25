import { useEffect, useRef } from 'react';
import type { EpisodeData, SceneItem } from '../types/story';
import { renderStoryFrame, STAGE_H, STAGE_W } from '../engine/drawScene';

interface MiniSceneThumbProps {
  episode: EpisodeData;
  scene: SceneItem;
  className?: string;
}

export function MiniSceneThumb({ episode, scene, className = '' }: MiniSceneThumbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    const scaleX = canvas.width / STAGE_W;
    const scaleY = canvas.height / STAGE_H;
    ctx.scale(scaleX, scaleY);
    renderStoryFrame(ctx, {
      episode,
      scene,
      sceneProgress: 0.42,
      globalTime: 1.8,
      talkAmount: 0.35,
      hideCaption: true,
    });
    ctx.restore();
  }, [
    episode.theme,
    episode.cast,
    episode.channelName,
    episode.channelHandle,
    episode.checklistTitle,
    episode.checklistItems,
    episode.comments,
    scene.template,
    scene.emotion,
    scene.weather,
    scene.comicPopText,
    scene.leftLabel,
    scene.rightLabel,
    scene.flashbackLabel,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={180}
      className={`block w-full h-full object-cover ${className}`}
    />
  );
}
