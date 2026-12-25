import { useEffect, useRef, useState } from 'react';
import type { Accessory, CaptionStyle, CharacterConfig, EpisodeData, HairStyle, ThemeId } from '../types/story';
import {
  CAPTION_STYLE_META,
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
  THEME_PALETTES,
} from '../data/presets';
import { drawCharacter } from '../engine/drawCharacter';

interface CastStyleViewProps {
  episode: EpisodeData;
  onUpdateEpisode: (patch: Partial<EpisodeData>) => void;
}

const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'curly', label: 'Curly Puffs' },
  { id: 'bob', label: 'Bob' },
  { id: 'bun', label: 'Top Bun' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'short', label: 'Short' },
];

const ACCESSORIES: { id: Accessory; label: string }[] = [
  { id: 'bow', label: 'Ribbon Bow' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'beanie', label: 'Beanie' },
  { id: 'cap', label: 'Cap' },
  { id: 'none', label: 'None' },
];

function CharacterPortrait({ character, bgColor }: { character: CharacterConfig; bgColor: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();
    const draw = () => {
      const t = (performance.now() - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawCharacter(ctx, {
        character,
        x: canvas.width / 2,
        y: canvas.height * 0.67,
        scale: 1.35,
        emotion: character.id === 'sister' ? 'panicked' : character.id === 'driver' ? 'annoyed' : 'happy',
        pose: character.id === 'host' ? 'wave' : character.id === 'driver' ? 'driving' : 'idle',
        time: t,
      });
      raf = window.requestAnimationFrame(draw);
    };
    draw();
    return () => window.cancelAnimationFrame(raf);
  }, [character, bgColor]);

  return <canvas ref={ref} width={340} height={300} className="block h-full w-full object-cover" />;
}

export function CastStyleView({ episode, onUpdateEpisode }: CastStyleViewProps) {
  const [selectedId, setSelectedId] = useState<'host' | 'sister' | 'driver'>('host');
  const activeChar = episode.cast[selectedId];
  const palette = THEME_PALETTES[episode.theme];

  const updateChar = (patch: Partial<CharacterConfig>) => {
    onUpdateEpisode({
      cast: {
        ...episode.cast,
        [selectedId]: {
          ...activeChar,
          ...patch,
        },
      },
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Cast & Visual Style
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Customize your characters, channel branding, color world, and caption look. Changes
            update every scene immediately.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#161922] p-1">
          {(['host', 'sister', 'driver'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedId(id)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedId === id
                  ? 'bg-amber-400 text-[#111318]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {episode.cast[id].name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        <div className="overflow-hidden rounded-2xl border border-[#262C3B] bg-[#141720]">
          <div className="h-[300px] w-full overflow-hidden">
            <CharacterPortrait character={activeChar} bgColor={palette.roomTop} />
          </div>
          <div className="border-t border-[#262C3B] p-4">
            <div className="font-display text-lg font-bold text-white">{activeChar.name}</div>
            <div className="text-xs text-slate-400">{activeChar.roleLabel}</div>
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-[#242936] bg-[#141720] p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Character Name
              </label>
              <input
                type="text"
                value={activeChar.name}
                onChange={(e) => updateChar({ name: e.target.value })}
                className="w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Hair Style</label>
              <select
                value={activeChar.hairStyle}
                onChange={(e) => updateChar({ hairStyle: e.target.value as HairStyle })}
                className="w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                {HAIR_STYLES.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <div className="mb-2 text-xs font-medium text-slate-400">Skin Tone</div>
              <div className="flex flex-wrap gap-2">
                {SKIN_TONES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateChar({ skinTone: hex })}
                    className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      activeChar.skinTone === hex ? 'border-amber-400' : 'border-white/15'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-medium text-slate-400">Hair Color</div>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateChar({ hairColor: hex })}
                    className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      activeChar.hairColor === hex ? 'border-amber-400' : 'border-white/15'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-medium text-slate-400">Outfit Color</div>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateChar({ outfitColor: hex })}
                    className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      activeChar.outfitColor === hex ? 'border-amber-400' : 'border-white/15'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-medium text-slate-400">Accessory</div>
            <div className="flex flex-wrap gap-2">
              {ACCESSORIES.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => updateChar({ accessory: acc.id })}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeChar.accessory === acc.id
                      ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                      : 'border-[#2A3040] bg-[#0F1219] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#242936] pt-5">
            <h2 className="mb-4 font-display text-sm font-semibold text-white">
              Channel Branding & Subtitles
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Channel Name
                </label>
                <input
                  type="text"
                  value={episode.channelName}
                  onChange={(e) => onUpdateEpisode({ channelName: e.target.value })}
                  className="w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Handle</label>
                <input
                  type="text"
                  value={episode.channelHandle}
                  onChange={(e) => onUpdateEpisode({ channelHandle: e.target.value })}
                  className="w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Subtitle Style
                </label>
                <select
                  value={episode.captionStyle}
                  onChange={(e) =>
                    onUpdateEpisode({ captionStyle: e.target.value as CaptionStyle })
                  }
                  className="w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  {(Object.keys(CAPTION_STYLE_META) as CaptionStyle[]).map((k) => (
                    <option key={k} value={k}>
                      {CAPTION_STYLE_META[k].label} — {CAPTION_STYLE_META[k].desc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  World Theme
                </label>
                <select
                  value={episode.theme}
                  onChange={(e) => onUpdateEpisode({ theme: e.target.value as ThemeId })}
                  className="w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  {(Object.keys(THEME_PALETTES) as ThemeId[]).map((id) => (
                    <option key={id} value={id}>
                      {THEME_PALETTES[id].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={episode.showWatermark}
                onChange={(e) => onUpdateEpisode({ showWatermark: e.target.checked })}
                className="h-4 w-4 rounded accent-amber-400"
              />
              Show handle watermark in top-left corner of video
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
