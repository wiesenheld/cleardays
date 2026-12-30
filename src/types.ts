export type ColorKey =
  | 'amber'
  | 'teal'
  | 'ocean'
  | 'moss'
  | 'rose'
  | 'plum'
  | 'indigo'
  | 'gold'
  | 'slate'
  | 'clay'
  | 'berry'
  | 'pine';

export type IconKey =
  | 'wine'
  | 'cigarette'
  | 'wind'
  | 'leaf'
  | 'flask'
  | 'pill'
  | 'tablets'
  | 'dices'
  | 'eyeOff'
  | 'coffee'
  | 'candy'
  | 'smartphone'
  | 'sparkles'
  | 'heart'
  | 'flame'
  | 'droplets'
  | 'moon'
  | 'dumbbell'
  | 'gamepad'
  | 'cookie'
  | 'beer'
  | 'martini'
  | 'cupSoda'
  | 'brain'
  | 'bookOpen'
  | 'sun';

export type SubstanceCategory = 'substance' | 'habit';

export interface SubstanceTemplate {
  id: string;
  name: string;
  icon: IconKey;
  color: ColorKey;
  category: SubstanceCategory;
}

export interface ResetEntry {
  id: string;
  /** When the clock was restarted. */
  at: string;
  /** The start time of the chapter that just ended. */
  previousStart: string;
  /** How long that chapter lasted, in milliseconds. */
  previousStreakMs: number;
  note?: string;
}

export interface Counter {
  id: string;
  /** Set when this counter came from the built-in library. */
  substanceId?: string;
  name: string;
  icon: IconKey;
  color: ColorKey;
  /** ISO timestamp for when this chapter of abstinence began. */
  startedAt: string;
  createdAt: string;
  /** Optional daily spend in the user's selected currency. */
  dailySpend?: number;
  /** Optional personal reason for staying clear. */
  why?: string;
  resets: ResetEntry[];
}

export type Language = 'en' | 'de' | 'fr';

export interface Settings {
  onboarded: boolean;
  name: string;
  currency: string;
  isDemo: boolean;
  language: Language;
}

export interface AppState {
  counters: Counter[];
  settings: Settings;
  /** Map of local date key (YYYY-MM-DD) to the ISO time the pledge was made. */
  pledges: Record<string, string>;
}

export type Route =
  | { name: 'home' }
  | { name: 'journey' }
  | { name: 'settings' }
  | { name: 'counter'; id: string };
