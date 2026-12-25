import { Copy, Loader2, Mic, Trash2, Volume2 } from 'lucide-react';
import type {
  CameraMove,
  CommentItem,
  Emotion,
  EpisodeData,
  SceneItem,
  SceneTemplate,
  SfxType,
  SpeakerRole,
  WeatherEffect,
} from '../types/story';
import { SCENE_TEMPLATE_META } from '../data/presets';
import { audioEngine } from '../engine/audioEngine';

interface SceneInspectorProps {
  episode: EpisodeData;
  scene: SceneItem;
  sceneIndex: number;
  isGeneratingVoice: boolean;
  onUpdateScene: (patch: Partial<SceneItem>) => void;
  onUpdateEpisode: (patch: Partial<EpisodeData>) => void;
  onDuplicateScene: () => void;
  onDeleteScene: () => void;
  onGenerateSceneVoice: () => void;
}

const EMOTIONS: { id: Emotion; label: string }[] = [
  { id: 'happy', label: 'Happy' },
  { id: 'panicked', label: 'Panicked' },
  { id: 'shocked', label: 'Shocked' },
  { id: 'smug', label: 'Smug' },
  { id: 'sleepy', label: 'Sleepy' },
  { id: 'laughing', label: 'Laughing' },
  { id: 'zen', label: 'Zen' },
  { id: 'annoyed', label: 'Annoyed' },
];

const CAMERAS: { id: CameraMove; label: string }[] = [
  { id: 'static', label: 'Steady' },
  { id: 'zoom-in', label: 'Slow Zoom In' },
  { id: 'zoom-out', label: 'Zoom Out' },
  { id: 'pan-right', label: 'Pan Right' },
  { id: 'pan-left', label: 'Pan Left' },
  { id: 'shake', label: 'Comic Shake' },
];

const WEATHER: { id: WeatherEffect; label: string }[] = [
  { id: 'none', label: 'Clear' },
  { id: 'snow', label: 'Snowfall' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'confetti', label: 'Confetti' },
];

const SFX_LIST: { id: SfxType; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'screech', label: 'Bus Screech' },
  { id: 'whoosh', label: 'Whoosh' },
  { id: 'alarm', label: 'Phone Alarm' },
  { id: 'knock', label: 'Door Knock' },
  { id: 'pop', label: 'Bubble Pop' },
  { id: 'ding', label: 'Ding' },
  { id: 'flash', label: 'Camera Flash' },
  { id: 'scratch', label: 'Record Scratch' },
  { id: 'laugh', label: 'Chuckle' },
];

const SPEAKERS: { id: SpeakerRole; label: string }[] = [
  { id: 'host', label: 'Host' },
  { id: 'sister', label: 'Co-Star' },
  { id: 'driver', label: 'Driver' },
  { id: 'narrator', label: 'Narrator' },
];

export function SceneInspector({
  episode,
  scene,
  sceneIndex,
  isGeneratingVoice,
  onUpdateScene,
  onUpdateEpisode,
  onDuplicateScene,
  onDeleteScene,
  onGenerateSceneVoice,
}: SceneInspectorProps) {
  const inputCls =
    'w-full rounded-lg border border-[#2A3040] bg-[#0F1219] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none';
  const labelCls = 'mb-1.5 block text-xs font-medium text-slate-400';

  const updateComment = (idx: number, patch: Partial<CommentItem>) => {
    const next = episode.comments.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    onUpdateEpisode({ comments: next });
  };

  return (
    <aside className="flex w-full flex-col border-t border-[#242936] bg-[#141720] lg:w-[356px] lg:shrink-0 lg:border-l lg:border-t-0">
      <div className="flex items-center justify-between border-b border-[#242936] px-5 py-3.5">
        <div className="min-w-0">
          <h2 className="truncate font-display text-sm font-semibold text-slate-100">
            Scene {sceneIndex + 1} · {scene.title}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onDuplicateScene}
            title="Duplicate scene"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A3040] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDeleteScene}
            disabled={episode.scenes.length <= 1}
            title="Delete scene"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A3040] text-slate-300 transition-colors hover:border-rose-500/60 hover:text-rose-400 disabled:opacity-35"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <div>
          <label className={labelCls}>Scene Title</label>
          <input
            type="text"
            value={scene.title}
            onChange={(e) => onUpdateScene({ title: e.target.value })}
            className={inputCls}
            placeholder="Scene label"
          />
        </div>

        <div>
          <label className={labelCls}>Scene Template</label>
          <select
            value={scene.template}
            onChange={(e) => onUpdateScene({ template: e.target.value as SceneTemplate })}
            className={inputCls}
          >
            {(Object.keys(SCENE_TEMPLATE_META) as SceneTemplate[]).map((key) => (
              <option key={key} value={key}>
                {SCENE_TEMPLATE_META[key].label} — {SCENE_TEMPLATE_META[key].shortDesc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-slate-400">Narration / Caption</label>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {scene.narration.trim() ? scene.narration.trim().split(/\s+/).length : 0} words
            </span>
          </div>
          <textarea
            rows={3}
            value={scene.narration}
            onChange={(e) => onUpdateScene({ narration: e.target.value })}
            className={`${inputCls} resize-none leading-relaxed`}
            placeholder="Type what the character says..."
          />
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onGenerateSceneVoice}
              disabled={isGeneratingVoice || !scene.narration.trim()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/25 disabled:opacity-50 whitespace-nowrap"
            >
              {isGeneratingVoice ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
              {scene.voiceAudioBase64 ? 'Regenerate Voice' : 'Generate AI Voice'}
            </button>
            {scene.voiceAudioBase64 && (
              <button
                type="button"
                onClick={() =>
                  void audioEngine.playVoiceBase64(
                    `${episode.id}-${scene.id}`,
                    scene.voiceAudioBase64!
                  )
                }
                title="Preview voice"
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[#2A3040] text-slate-200 hover:border-amber-400/50 hover:text-amber-300"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Speaker Voice</label>
            <select
              value={scene.speaker}
              onChange={(e) => onUpdateScene({ speaker: e.target.value as SpeakerRole })}
              className={inputCls}
            >
              {SPEAKERS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                  {s.id === 'host'
                    ? ` (${episode.cast.host.name})`
                    : s.id === 'sister'
                      ? ` (${episode.cast.sister.name})`
                      : s.id === 'driver'
                        ? ` (${episode.cast.driver.name})`
                        : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Expression</label>
            <select
              value={scene.emotion}
              onChange={(e) => onUpdateScene({ emotion: e.target.value as Emotion })}
              className={inputCls}
            >
              {EMOTIONS.map((em) => (
                <option key={em.id} value={em.id}>
                  {em.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Camera Move</label>
            <select
              value={scene.camera}
              onChange={(e) => onUpdateScene({ camera: e.target.value as CameraMove })}
              className={inputCls}
            >
              {CAMERAS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Atmosphere</label>
            <select
              value={scene.weather}
              onChange={(e) => onUpdateScene({ weather: e.target.value as WeatherEffect })}
              className={inputCls}
            >
              {WEATHER.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Sound Effect</label>
            <div className="flex gap-1.5">
              <select
                value={scene.sfx}
                onChange={(e) => {
                  const val = e.target.value as SfxType;
                  onUpdateScene({ sfx: val });
                  audioEngine.playSfx(val);
                }}
                className={inputCls}
              >
                {SFX_LIST.map((sf) => (
                  <option key={sf.id} value={sf.id}>
                    {sf.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Comic Pop-Up</label>
            <input
              type="text"
              value={scene.comicPopText || ''}
              onChange={(e) => onUpdateScene({ comicPopText: e.target.value })}
              className={inputCls}
              placeholder="WAIT!!! / LOL"
              maxLength={12}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-slate-400">Scene Duration</label>
            <span className="font-mono text-xs text-slate-200 tabular-nums">
              {scene.durationSec.toFixed(1)}s
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={10}
            step={0.1}
            value={scene.durationSec}
            onChange={(e) => onUpdateScene({ durationSec: Number(e.target.value) })}
            className="w-full accent-amber-400"
          />
        </div>

        {/* Context-sensitive fields for special templates */}
        {scene.template === 'split-screen' && (
          <div className="space-y-3 border-t border-[#242936] pt-4">
            <div className="text-xs font-semibold text-slate-200">Split-Screen Labels</div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={scene.leftLabel || ''}
                onChange={(e) => onUpdateScene({ leftLabel: e.target.value })}
                className={inputCls}
                placeholder="ME · 6:32 AM"
              />
              <input
                type="text"
                value={scene.rightLabel || ''}
                onChange={(e) => onUpdateScene({ rightLabel: e.target.value })}
                className={inputCls}
                placeholder="CHAOS · 7:14 AM"
              />
            </div>
          </div>
        )}

        {scene.template === 'flashback' && (
          <div className="space-y-2 border-t border-[#242936] pt-4">
            <label className={labelCls}>Flashback Tape Label</label>
            <input
              type="text"
              value={scene.flashbackLabel || ''}
              onChange={(e) => onUpdateScene({ flashbackLabel: e.target.value })}
              className={inputCls}
              placeholder="freshman year"
            />
          </div>
        )}

        {scene.template === 'checklist-intro' && (
          <div className="space-y-2.5 border-t border-[#242936] pt-4">
            <div className="text-xs font-semibold text-slate-200">Checklist Card Text</div>
            <input
              type="text"
              value={episode.checklistTitle}
              onChange={(e) => onUpdateEpisode({ checklistTitle: e.target.value })}
              className={inputCls}
              placeholder="my morning"
            />
            {[0, 1, 2].map((i) => (
              <input
                key={i}
                type="text"
                value={episode.checklistItems[i]}
                onChange={(e) => {
                  const next: [string, string, string] = [...episode.checklistItems] as [
                    string,
                    string,
                    string,
                  ];
                  next[i] = e.target.value;
                  onUpdateEpisode({ checklistItems: next });
                }}
                className={inputCls}
                placeholder={`Line ${i + 1}`}
              />
            ))}
          </div>
        )}

        {scene.template === 'phone-comments' && (
          <div className="space-y-2.5 border-t border-[#242936] pt-4">
            <div className="text-xs font-semibold text-slate-200">Scrolling Comments</div>
            {episode.comments.map((c, idx) => (
              <div key={idx} className="grid grid-cols-[110px_1fr] gap-2">
                <input
                  type="text"
                  value={c.user}
                  onChange={(e) => updateComment(idx, { user: e.target.value })}
                  className={inputCls}
                  placeholder="@user"
                />
                <input
                  type="text"
                  value={c.text}
                  onChange={(e) => updateComment(idx, { text: e.target.value })}
                  className={inputCls}
                  placeholder="Comment text"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
