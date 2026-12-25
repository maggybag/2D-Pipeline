import { ArrowLeft, ArrowRight, Plus, Volume2 } from 'lucide-react';
import type { EpisodeData } from '../types/story';
import { MiniSceneThumb } from './MiniSceneThumb';

interface TimelineStripProps {
  episode: EpisodeData;
  activeSceneIndex: number;
  sceneProgress: number;
  isPlaying: boolean;
  onSelectScene: (index: number) => void;
  onMoveScene: (index: number, direction: -1 | 1) => void;
  onAddScene: () => void;
}

export function TimelineStrip({
  episode,
  activeSceneIndex,
  sceneProgress,
  isPlaying,
  onSelectScene,
  onMoveScene,
  onAddScene,
}: TimelineStripProps) {
  const totalSec = episode.scenes.reduce((acc, s) => acc + s.durationSec, 0);

  return (
    <section className="border-t border-[#242936] bg-[#12151C] px-5 py-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Storyboard</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{episode.scenes.length} scenes</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{totalSec.toFixed(1)}s total</span>
        </div>

        <button
          type="button"
          onClick={onAddScene}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C3344] bg-[#1A1E29] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Scene
        </button>
      </div>

      <div className="flex items-stretch gap-3 overflow-x-auto pb-1.5">
        {episode.scenes.map((scene, idx) => {
          const isActive = idx === activeSceneIndex;
          return (
            <div
              key={scene.id}
              onClick={() => onSelectScene(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectScene(idx);
                }
              }}
              className={`group relative flex w-44 shrink-0 cursor-pointer flex-col overflow-hidden rounded-xl border transition-all ${
                isActive
                  ? 'border-amber-400 bg-[#1B202C] shadow-[0_0_0_1px_rgba(251,191,36,0.35)]'
                  : 'border-[#262C3B] bg-[#161922] hover:border-[#3A4257]'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#0E1015]">
                <MiniSceneThumb episode={episode} scene={scene} />
                {isActive && (
                  <div
                    className="absolute bottom-0 left-0 h-1 bg-amber-400 transition-[width] duration-75"
                    style={{ width: `${Math.round((isPlaying ? sceneProgress : 1) * 100)}%` }}
                  />
                )}
                {scene.voiceAudioBase64 && (
                  <span
                    title="AI voiceover ready"
                    className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-black/70 text-amber-300"
                  >
                    <Volume2 className="h-3 w-3" />
                  </span>
                )}
                <div className="absolute left-1.5 top-1.5 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveScene(idx, -1);
                    }}
                    title="Move left"
                    className="flex h-5 w-5 items-center justify-center rounded bg-black/75 text-slate-200 hover:text-amber-300 disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === episode.scenes.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveScene(idx, 1);
                    }}
                    title="Move right"
                    className="flex h-5 w-5 items-center justify-center rounded bg-black/75 text-slate-200 hover:text-amber-300 disabled:opacity-30"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-slate-100">
                    {idx + 1}. {scene.title}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                  {scene.durationSec.toFixed(1)}s
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
