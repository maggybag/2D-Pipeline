import { Copy, RotateCcw, Trash2 } from 'lucide-react';
import type { EpisodeData } from '../types/story';
import { THEME_PALETTES } from '../data/presets';
import { MiniSceneThumb } from './MiniSceneThumb';

interface EpisodesViewProps {
  episodes: EpisodeData[];
  activeEpisodeId: string;
  onOpenEpisode: (ep: EpisodeData) => void;
  onDuplicateEpisode: (ep: EpisodeData) => void;
  onDeleteEpisode: (id: string) => void;
  onRestoreDemo: () => void;
}

export function EpisodesView({
  episodes,
  activeEpisodeId,
  onOpenEpisode,
  onDuplicateEpisode,
  onDeleteEpisode,
  onRestoreDemo,
}: EpisodesViewProps) {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">Episodes</h1>
          <p className="mt-2 text-sm text-slate-400">
            Your saved animated storytime episodes. Open any project to keep editing or export.
          </p>
        </div>

        <button
          type="button"
          onClick={onRestoreDemo}
          className="inline-flex items-center gap-2 rounded-lg border border-[#2C3344] bg-[#161922] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Load Flagship Demo
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {episodes.map((ep) => {
          const isCurrent = ep.id === activeEpisodeId;
          const totalSec = ep.scenes.reduce((acc, s) => acc + s.durationSec, 0);
          const coverScene = ep.scenes[0];
          const themeLabel = THEME_PALETTES[ep.theme]?.label || ep.theme;
          return (
            <div
              key={ep.id}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#141720] transition-colors ${
                isCurrent ? 'border-amber-400' : 'border-[#252B39] hover:border-[#3A4358]'
              }`}
            >
              <button
                type="button"
                onClick={() => onOpenEpisode(ep)}
                className="relative aspect-video w-full overflow-hidden bg-[#0E1015] text-left"
              >
                {coverScene && <MiniSceneThumb episode={ep} scene={coverScene} />}
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{themeLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{ep.scenes.length} scenes</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{totalSec.toFixed(0)}s</span>
                  </div>
                  <h2 className="mt-1.5 line-clamp-2 font-display text-base font-semibold text-white">
                    {ep.title}
                  </h2>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#222735] pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenEpisode(ep)}
                    className="text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap"
                  >
                    {isCurrent ? 'Continue Editing' : 'Open in Studio'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDuplicateEpisode(ep)}
                      title="Duplicate"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-[#222736] hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={episodes.length <= 1}
                      onClick={() => onDeleteEpisode(ep.id)}
                      title="Delete"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
