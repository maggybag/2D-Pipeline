export type SceneTemplate =
  | 'bus-chase'
  | 'bus-interior'
  | 'neighborhood'
  | 'split-screen'
  | 'checklist-intro'
  | 'bedroom-host'
  | 'phone-comments'
  | 'flashback'
  | 'bus-driver-pov'
  | 'ending-cta';

export type SpeakerRole = 'host' | 'sister' | 'driver' | 'narrator';

export type Emotion =
  | 'happy'
  | 'shocked'
  | 'panicked'
  | 'sleepy'
  | 'smug'
  | 'laughing'
  | 'zen'
  | 'annoyed';

export type CameraMove = 'static' | 'zoom-in' | 'zoom-out' | 'pan-right' | 'pan-left' | 'shake';

export type WeatherEffect = 'none' | 'snow' | 'sparkles' | 'hearts' | 'confetti';

export type SfxType =
  | 'none'
  | 'whoosh'
  | 'knock'
  | 'alarm'
  | 'pop'
  | 'flash'
  | 'screech'
  | 'laugh'
  | 'ding'
  | 'scratch';

export type ThemeId =
  | 'winter-dusk'
  | 'pastel-morning'
  | 'cozy-sunset'
  | 'golden-campus'
  | 'midnight-study';

export type CaptionStyle = 'pill-karaoke' | 'pop-outline' | 'cinema-minimal' | 'comic-burst';

export type HairStyle = 'ponytail' | 'curly' | 'bob' | 'spiky' | 'bun' | 'short';

export type Accessory = 'bow' | 'glasses' | 'headphones' | 'beanie' | 'cap' | 'none';

export interface CharacterConfig {
  id: 'host' | 'sister' | 'driver';
  name: string;
  roleLabel: string;
  skinTone: string;
  hairColor: string;
  hairStyle: HairStyle;
  outfitColor: string;
  outfitAccent: string;
  accessory: Accessory;
}

export interface CommentItem {
  user: string;
  text: string;
  likes: string;
}

export interface SceneItem {
  id: string;
  title: string;
  template: SceneTemplate;
  narration: string;
  speaker: SpeakerRole;
  emotion: Emotion;
  camera: CameraMove;
  weather: WeatherEffect;
  sfx: SfxType;
  comicPopText?: string;
  leftLabel?: string;
  rightLabel?: string;
  flashbackLabel?: string;
  durationSec: number;
  /** Optional base64 WAV data returned from Gemini TTS (kept in memory during session) */
  voiceAudioBase64?: string;
  voiceMimeType?: string;
}

export interface EpisodeData {
  id: string;
  title: string;
  tagline: string;
  channelName: string;
  channelHandle: string;
  theme: ThemeId;
  captionStyle: CaptionStyle;
  showWatermark: boolean;
  checklistTitle: string;
  checklistItems: [string, string, string];
  comments: CommentItem[];
  cast: {
    host: CharacterConfig;
    sister: CharacterConfig;
    driver: CharacterConfig;
  };
  scenes: SceneItem[];
  updatedAt: number;
}

export interface ThemePalette {
  id: ThemeId;
  label: string;
  description: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  ground: string;
  groundShadow: string;
  road: string;
  houseWallA: string;
  houseWallB: string;
  houseRoof: string;
  windowGlow: string;
  roomTop: string;
  roomBottom: string;
  accent: string;
  accentSoft: string;
  accentDark: string;
  busBody: string;
  busTrim: string;
}

export type ActiveTab = 'studio' | 'ai' | 'cast' | 'episodes';
