export type SpeakerId = 'momo' | 'tori' | 'mom' | 'becca' | 'claire' | 'jade';

export type Expression =
  | 'neutral'
  | 'thoughtful'
  | 'firm'
  | 'worried'
  | 'sweet'
  | 'tired'
  | 'shock'
  | 'beet'
  | 'laugh'
  | 'sideeye';

export type GlowState = 'day1' | 'day3' | 'day5' | 'day30';

export type ForegroundId = 'none' | 'classroom-desk' | 'cafeteria-table' | 'front-door-trim' | 'library-table';

export type MomoOutfit =
  | 'plaid'
  | 'prep'
  | 'hoodie'
  | 'cardigan'
  | 'pajamas'
  | 'coral-tee'
  | 'sage-sweat'
  | 'butter-knit'
  | 'lavender-knit'
  | 'strawberry-hoodie'
  | 'cream-bow'
  | 'yellow-sundress'
  | 'berry-tee'
  | 'cat-sweater'
  | 'pink-cardigan'
  | 'cream-cardigan';

export type ToriOutfit =
  | 'day1-vest'
  | 'day4-yellow'
  | 'day5-coral'
  | 'week2-mint'
  | 'week3-lavender'
  | 'day30-peach'
  | 'denim-tee'
  | 'mint-track'
  | 'tennis-blue'
  | 'olive-pinafore'
  | 'pink-zip'
  | 'peach-cardi';

export type MomOutfit =
  | 'sage-cardi'
  | 'cream-knit'
  | 'terracotta'
  | 'navy-blouse';

export type BeccaOutfit =
  | 'becca-lavender'
  | 'becca-coquette'
  | 'becca-burgundy';

export type ClaireOutfit =
  | 'claire-yellow';

export type CharProp =
  | 'none'
  | 'phone'
  | 'lipgloss'
  | 'spoons'
  | 'oatbowl'
  | 'toothbrush'
  | 'vaseline'
  | 'washcloth'
  | 'beet'
  | 'scarf'
  | 'lotion'
  | 'hanger'
  | 'pencil'
  | 'notebook'
  | 'mug'
  | 'lunchbag'
  | 'tissue'
  | 'icecube'
  | 'shoe'
  | 'crumpled-sheet'
  | 'iced-coffee'
  | 'sketchbook'
  | 'heavy-bag'
  | 'umbrella'
  | 'folder';

export type ActionPose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'wave'
  | 'celebrate'
  | 'rub-eyes'
  | 'spoon-eyes'
  | 'brush-brows'
  | 'press-lashes'
  | 'washcloth-lips'
  | 'mix-oat'
  | 'reach-out'
  | 'drag-lead'
  | 'drag-pull'
  | 'tap-elbow'
  | 'scrub-cheeks'
  | 'rub-mask'
  | 'dab-lips'
  | 'smooth-hair'
  | 'splash-water'
  | 'shrug'
  | 'point-right'
  | 'hold-up'
  | 'panic'
  | 'chin-rest'
  | 'drop-pencil'
  | 'apply-lotion'
  | 'wrap-hair';

export type BackgroundId =
  | 'front-door'
  | 'classroom-harsh'
  | 'classroom-glow'
  | 'classroom-angle'
  | 'lunch-table'
  | 'hallway-lockers'
  | 'hallway-perspective'
  | 'hallway-angle-left'
  | 'hallway-angle-right'
  | 'kitchen'
  | 'kitchen-angle'
  | 'bathroom-vanity'
  | 'bedroom-desk'
  | 'bedroom-closet'
  | 'dream-confetti'
  | 'scrapbook-card'
  | 'starburst-pink'
  | 'starburst-blue'
  | 'starburst-gold'
  | 'starburst-mint'
  | 'library'
  | 'school-doors-rain'
  | 'school-steps-sunlit';

export type LofiTrackId =
  | 'morning-haze'
  | 'bet-bounce'
  | 'kitchen-chill'
  | 'glow-groove'
  | 'chaos-comedy'
  | 'day30-triumph';

export type SfxId =
  | 'door-latch'
  | 'chime'
  | 'sparkle'
  | 'bell-ring'
  | 'school-bell'
  | 'pop'
  | 'whoosh'
  | 'swoosh-soft'
  | 'freezer-chill'
  | 'spoon-clink'
  | 'buzz-no'
  | 'ding-yes'
  | 'tap-desk'
  | 'camera-shutter'
  | 'splat-beet'
  | 'scrub'
  | 'pencil-drop'
  | 'page-flip'
  | 'footstep'
  | 'record-scratch'
  | 'bubble-pop'
  | 'notify'
  | 'boing'
  | 'victory-chord';

export type TransitionType =
  | 'cut'
  | 'fade'
  | 'wipe'
  | 'wave-wipe'
  | 'iris'
  | 'slide'
  | 'push-left'
  | 'push-right'
  | 'flash'
  | 'zoom'
  | 'diag-wipe';

export interface CharacterPlacement {
  id: SpeakerId;
  x: number;
  endX?: number; // If set, character walks/runs smoothly from x to endX!
  y: number;
  endY?: number;
  scale: number;
  expr: Expression;
  glowState?: GlowState;
  seated?: boolean;
  outfit?: MomoOutfit;
  toriOutfit?: ToriOutfit;
  momOutfit?: MomOutfit;
  beccaOutfit?: BeccaOutfit;
  claireOutfit?: ClaireOutfit;
  prop?: CharProp;
  pose?: ActionPose;
  flipX?: boolean;
  gesture?: number;
  bob?: boolean;
  enterFrom?: 'left' | 'right' | 'bottom' | 'none';
  sweatDrops?: boolean;
  blushGlow?: boolean;
  floatingStars?: boolean;
  motionLines?: boolean;
}

export type IconId =
  | 'lipgloss'
  | 'serum-30'
  | 'dollar'
  | 'dollar-zero'
  | 'wallet-empty'
  | 'eye-puff'
  | 'zzz'
  | 'water-drops'
  | 'backpack'
  | 'book'
  | 'bulb-harsh'
  | 'messy-hair'
  | 'battery-low'
  | 'calendar-30'
  | 'highlighter'
  | 'spoon-ice'
  | 'ice-cube'
  | 'oat-bowl'
  | 'honey-dipper'
  | 'lemon'
  | 'baking-soda'
  | 'toothpaste'
  | 'germ-hand'
  | 'tissue'
  | 'toothbrush'
  | 'vaseline'
  | 'washcloth'
  | 'sugar-jar'
  | 'beet'
  | 'strawberry'
  | 'scarf'
  | 'pillow'
  | 'lotion'
  | 'vanilla'
  | 'conditioner'
  | 'perfume'
  | 'hanger'
  | 'sun-window'
  | 'clock'
  | 'bell'
  | 'shoe'
  | 'camera'
  | 'trophy'
  | 'sparkles'
  | 'heart'
  | 'question'
  | 'check-circle';

export interface PopSticker {
  text?: string;
  sub?: string;
  icon?: IconId;
  crossed?: boolean;
  size?: number;
  x: number;
  y: number;
  at: number; // seconds after shot start
  color?: string;
  angle?: number;
  value?: number; // 0..100 for meter bars
  kind?: 'icon' | 'badge' | 'toast' | 'bubble' | 'stamp' | 'emoji' | 'money-zero' | 'rule-ban' | 'meter' | 'check';
}

export type MacroDemoId =
  | 'alarm-snooze'
  | 'spoons-freezer'
  | 'spoon-wrist'
  | 'spoons-glide'
  | 'ice-burn'
  | 'oat-crush'
  | 'oat-soak'
  | 'honey-stir'
  | 'oat-mix'
  | 'desk-germs'
  | 'brow-tissue'
  | 'lash-press'
  | 'lip-steam'
  | 'beet-drop'
  | 'beet-scrub'
  | 'hair-part'
  | 'satin-sleep'
  | 'lotion-mist'
  | 'window-rack'
  | 'pencil-clatter'
  | 'highlighter-sus'
  | 'glow-meter';

export type OverlaySpec =
  | { type: 'none' }
  | { type: 'title-card'; kicker: string; title: string; subtitle?: string; accent?: string }
  | { type: 'stamp'; text: string; sub?: string; color?: string; angle?: number; x?: number; y?: number }
  | { type: 'habit-badge'; number: number; total: number; title: string; subtitle: string; color?: string }
  | {
      type: 'dont-do';
      title: string;
      dontTitle: string;
      dontBullets: string[];
      doTitle: string;
      doBullets: string[];
      dontIcon?: 'ice' | 'lemon' | 'sugar';
      doIcon?: 'spoons' | 'oats' | 'washcloth';
    }
  | {
      type: 'trio-split';
      panels: {
        label: string;
        sub: string;
        bg: string;
        charId?: SpeakerId;
        expr?: Expression;
        outfit?: MomoOutfit;
        prop?: CharProp;
        pose?: ActionPose;
        icon?: string;
      }[];
    }
  | {
      type: 'diag-split';
      leftBg: string;
      rightBg: string;
      leftLabel: string;
      rightLabel: string;
      leftTitle: string;
      rightTitle: string;
      leftChar?: CharacterPlacement;
      rightChar?: CharacterPlacement;
      rightSub?: string;
    }
  | {
      type: 'torn-split';
      leftBg: string;
      rightBg: string;
      leftLabel: string;
      rightLabel: string;
      leftTitle: string;
      rightTitle: string;
      leftChar?: CharacterPlacement;
      rightChar?: CharacterPlacement;
      leftBadge?: string;
      rightBadge?: string;
      leftDemo?: MacroDemoId;
      rightDemo?: MacroDemoId;
    }
  | {
      type: 'phone-insert';
      header: string;
      handle?: string;
      accent?: string;
      items: { user: string; text: string; tag?: string; color?: string }[];
      footer?: string;
    }
  | {
      type: 'macro-demo';
      demo: MacroDemoId;
      kicker?: string;
      title?: string;
      accent?: string;
    }
  | {
      type: 'recipe-card';
      kicker: string;
      title: string;
      steps: { label: string; detail: string; badge?: string }[];
      note?: string;
      accent?: string;
    }
  | {
      type: 'polaroid-compare';
      leftLabel: string;
      leftSub: string;
      rightLabel: string;
      rightSub: string;
      title?: string;
    }
  | {
      type: 'countdown';
      secondsLabel: string;
      caption: string;
      accent?: string;
      startVal?: number;
      endVal?: number;
    }
  | {
      type: 'poll-card';
      question: string;
      optionA: string;
      optionB: string;
      cta: string;
    }
  | {
      type: 'hair-trio';
      activeIdx: number;
    }
  | {
      type: 'capsule-grid';
      tops: number;
      bottoms: number;
      days: string[];
      tweak: string;
    }
  | {
      type: 'checklist-card';
      title: string;
      items: string[];
      accent?: string;
    }
  | {
      type: 'cheat-sheet';
      highlightStep?: number;
    }
  | {
      type: 'outro-cta';
      keyword: string;
      line1: string;
      line2: string;
    }
  | {
      type: 'counter-pill';
      label: string;
      value: string;
      color?: string;
    }
  | { type: 'serum-no' }
  | { type: 'calendar-flip' }
  | { type: 'highlighter-thought' }
  | { type: 'hair-diversity' }
  | { type: 'three-reasons-strip' }
  | { type: 'no-favors-title'; kicker?: string; title?: string; subtitle?: string }
  | { type: 'jade-text'; stage?: number }
  | { type: 'one-second-trick'; highlight?: 'warm' | 'cold' | 'both' }
  | { type: 'no-favors-cheat-sheet'; highlightStep?: number };

export interface CalloutCardSpec {
  badge: string;
  title: string;
  subtitle?: string;
  side?: 'left' | 'right';
  accent?: string;
  icon?: IconId;
  crossed?: boolean;
  tilt?: number;
  at?: number;
  until?: number;
  variant?: 'polaroid' | 'stamp-card' | 'recap';
}

export interface Shot {
  id: string;
  start: number;
  end: number;
  bg: BackgroundId;
  transition?: TransitionType;
  shotFocus?: 'wide' | 'medium' | 'closeup' | 'extreme';
  focusX?: number;
  focusY?: number;
  bgBlur?: boolean;
  filmstrip?: boolean;
  camera?: {
    zoom?: number;
    zoomEnd?: number;
    panX?: number;
    panY?: number;
    shake?: number;
  };
  chars: CharacterPlacement[];
  overlay?: OverlaySpec;
  calloutCard?: CalloutCardSpec;
  popups?: PopSticker[];
  sfx?: { at: number; id: SfxId; volume?: number }[];
  moodSparkles?: boolean;
  vignette?: 'soft' | 'warm' | 'cool' | 'dramatic' | 'glow';
  foreground?: ForegroundId;
  timeTag?: string;
  propShowcase?: 'none' | 'spoons-eye' | 'ice-drip' | 'oat-pour' | 'tissue-brow' | 'vaseline-lash' | 'steam-lip' | 'beet-run' | 'scrub-bubbles' | 'hair-edges' | 'scent-mist' | 'pencil-fall' | 'window-tops';
}

export interface SubtitleCue {
  start: number;
  end: number;
  speaker: SpeakerId;
  text: string;
  isDialogue?: boolean;
}

export interface ClipSpec {
  id: string;
  index: number;
  code: string;
  title: string;
  actLabel: string;
  audioUrl: string;
  duration: number;
  trackId: LofiTrackId;
  shots: Shot[];
  subtitles: SubtitleCue[];
}

export interface ChapterMark {
  id: string;
  label: string;
  shortLabel: string;
  clipIndex: number;
  offsetSec: number;
  globalSec: number;
  accent: string;
}

export interface LofiTrackMeta {
  id: LofiTrackId;
  title: string;
  mood: string;
  bpm: number;
  accent: string;
}
