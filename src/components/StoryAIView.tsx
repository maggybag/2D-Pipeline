import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import type { EpisodeData, SceneItem, ThemeId } from '../types/story';
import { STORY_IDEA_PRESETS, THEME_PALETTES } from '../data/presets';

interface StoryAIViewProps {
  currentEpisode: EpisodeData;
  onEpisodeCreated: (episode: EpisodeData, autoVoice: boolean) => void;
}

export function StoryAIView({ currentEpisode, onEpisodeCreated }: StoryAIViewProps) {
  const [idea, setIdea] = useState(STORY_IDEA_PRESETS[1].idea);
  const [theme, setTheme] = useState<ThemeId>(currentEpisode.theme);
  const [pacing, setPacing] = useState<'fast' | 'viral' | 'mini'>('viral');
  const [sceneCount, setSceneCount] = useState(9);
  const [autoVoice, setAutoVoice] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);
    if (!idea.trim()) {
      setError('Enter a short story premise first.');
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: idea.trim(),
          theme,
          pacing,
          sceneCount,
          channelName: currentEpisode.channelName,
          hostName: currentEpisode.cast.host.name,
          costarName: currentEpisode.cast.sister.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not generate story script.');
      }

      const newId = `ep-${Date.now()}`;
      const scenes: SceneItem[] = (data.scenes || []).map(
        (s: Omit<SceneItem, 'id'>, idx: number) => ({
          id: `sc-${idx + 1}-${Math.random().toString(36).slice(2, 6)}`,
          title: s.title || `Scene ${idx + 1}`,
          template: s.template || 'bedroom-host',
          narration: s.narration || '',
          speaker: s.speaker || 'host',
          emotion: s.emotion || 'happy',
          camera: s.camera || 'static',
          weather: s.weather || 'none',
          sfx: s.sfx || 'none',
          comicPopText: s.comicPopText || '',
          leftLabel: s.leftLabel || 'ME · CALM',
          rightLabel: s.rightLabel || 'CHAOS',
          flashbackLabel: s.flashbackLabel || 'earlier today',
          durationSec: Math.max(2.6, Math.min(7.5, Number(s.durationSec) || 4.2)),
        })
      );

      if (scenes.length === 0) {
        throw new Error('The script came back empty. Please try again.');
      }

      const items = Array.isArray(data.checklistItems) && data.checklistItems.length >= 3
        ? ([data.checklistItems[0], data.checklistItems[1], data.checklistItems[2]] as [
            string,
            string,
            string,
          ])
        : currentEpisode.checklistItems;

      const created: EpisodeData = {
        ...currentEpisode,
        id: newId,
        title: data.title || 'Untitled Storytime Episode',
        tagline: data.tagline || 'Created with StoryFrame Studio',
        theme,
        checklistTitle: data.checklistTitle || 'my story',
        checklistItems: items,
        comments: Array.isArray(data.comments) && data.comments.length > 0
          ? data.comments.slice(0, 4)
          : currentEpisode.comments,
        scenes,
        updatedAt: Date.now(),
      };

      onEpisodeCreated(created, autoVoice);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong while generating.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
          Turn any story idea into an animated episode
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
          Describe a funny, chaotic, or relatable moment. We write the cold-open hook, split-screen
          comparisons, notebook title card, scrolling comments, and comic punchlines—ready to voice
          and export.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Story Premise
            </label>
            <textarea
              rows={5}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Example: My brother tried to sneak a puppy into our apartment on picture day..."
              className="w-full resize-none rounded-xl border border-[#2A3040] bg-[#141720] p-4 text-sm leading-relaxed text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {STORY_IDEA_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setIdea(preset.idea);
                    setTheme(preset.theme);
                  }}
                  className="rounded-lg border border-[#2A3040] bg-[#161923] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2.5 block text-xs font-semibold text-slate-300">
              Visual Palette
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(Object.keys(THEME_PALETTES) as ThemeId[]).map((id) => {
                const p = THEME_PALETTES[id];
                const active = theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    className={`flex items-center gap-3.5 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-amber-400 bg-[#1B1F2B]'
                        : 'border-[#252B39] bg-[#13161E] hover:border-[#3A4256]'
                    }`}
                  >
                    <div
                      className="h-11 w-14 shrink-0 rounded-lg border border-white/10"
                      style={{
                        background: `linear-gradient(135deg, ${p.skyTop} 0%, ${p.skyBottom} 55%, ${p.accent} 100%)`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-100">{p.label}</div>
                      <div className="truncate text-xs text-slate-400">{p.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#242936] bg-[#141720] p-6">
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">Pacing</label>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#0E1015] p-1">
                {[
                  { id: 'fast', label: 'Snappy' },
                  { id: 'viral', label: 'Storytime' },
                  { id: 'mini', label: 'Relaxed' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPacing(opt.id as 'fast' | 'viral' | 'mini')}
                    className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      pacing === opt.id
                        ? 'bg-[#232836] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Scene Count</label>
                <span className="font-mono text-xs text-amber-300 tabular-nums">
                  {sceneCount} scenes
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={12}
                value={sceneCount}
                onChange={(e) => setSceneCount(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 border-t border-[#242936] pt-4">
              <input
                type="checkbox"
                checked={autoVoice}
                onChange={(e) => setAutoVoice(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-amber-400"
              />
              <span className="text-xs leading-relaxed text-slate-300">
                Automatically generate character voiceovers after the storyboard is created.
              </span>
            </label>

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {error}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-[#111318] transition-colors hover:bg-amber-300 disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Writing Storyboard…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Episode
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
