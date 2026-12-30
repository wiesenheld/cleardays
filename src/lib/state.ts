import type { AppState, ColorKey, Counter, IconKey, Language, ResetEntry, Settings } from '../types';
import { COLOR_KEYS } from '../data/colors';
import { substanceName } from '../data/substances';
import { getLanguage, isLanguage } from '../i18n';
import { addDays, DAY_MS, dateKey, HOUR_MS, MINUTE_MS, parseTime } from './time';

export const STORAGE_KEY = 'cleardays.state.v1';

const ICON_KEYS: IconKey[] = [
  'wine',
  'cigarette',
  'wind',
  'leaf',
  'flask',
  'pill',
  'tablets',
  'dices',
  'eyeOff',
  'coffee',
  'candy',
  'smartphone',
  'sparkles',
  'heart',
  'flame',
  'droplets',
  'moon',
  'dumbbell',
  'gamepad',
  'cookie',
  'beer',
  'martini',
  'cupSoda',
  'brain',
  'bookOpen',
  'sun',
];

export function freshState(language: Language = 'en'): AppState {
  return {
    counters: [],
    settings: { onboarded: false, name: '', currency: 'USD', isDemo: false, language },
    pledges: {},
  };
}

interface DemoCopy {
  alcoholWhy: string;
  alcoholSecondNote: string;
  alcoholFirstNote: string;
  nicotineWhy: string;
  nicotineNote: string;
  cannabisWhy: string;
  cannabisNote: string;
}

const DEMO_COPY: Record<Language, DemoCopy> = {
  en: {
    alcoholWhy: 'Wake up clear-headed and be fully present for my daughter.',
    alcoholSecondNote: 'I thought I could have just one. Now I know better.',
    alcoholFirstNote: 'A wedding weekend taught me my limits. I was back on track the next morning.',
    nicotineWhy: 'Breathe easier on morning runs and be free of the 6pm cravings.',
    nicotineNote: 'A stressful deadline got the better of me. Trying again with more support this time.',
    cannabisWhy: 'Think clearly and show up as myself.',
    cannabisNote: 'Old friends, old habit. I know I can do this.',
  },
  de: {
    alcoholWhy: 'Klar im Kopf aufwachen und ganz für meine Tochter da sein.',
    alcoholSecondNote: 'Ich dachte, eins wäre okay. Jetzt weiß ich es besser.',
    alcoholFirstNote:
      'Ein Hochzeitswochenende hat mir meine Grenzen gezeigt. Am nächsten Morgen war ich wieder auf Kurs.',
    nicotineWhy: 'Beim Morgenlauf leichter atmen und die Gier um 18 Uhr loswerden.',
    nicotineNote: 'Eine stressige Deadline war stärker als ich. Diesmal versuche ich es mit mehr Unterstützung.',
    cannabisWhy: 'Klar denken und als ich selbst auftreten.',
    cannabisNote: 'Alte Freunde, alte Gewohnheit. Ich weiß, dass ich das kann.',
  },
  fr: {
    alcoholWhy: 'Me réveiller les idées claires et être pleinement présent pour ma fille.',
    alcoholSecondNote: 'Je pensais pouvoir m’arrêter à un seul verre. Maintenant je sais.',
    alcoholFirstNote:
      'Un week-end de mariage m’a montré mes limites. J’étais de retour sur la bonne voie dès le lendemain matin.',
    nicotineWhy: 'Respirer plus facilement en courant le matin et être libéré des envies de 18 h.',
    nicotineNote: 'Une échéance stressante a eu raison de moi. Je réessaie avec plus de soutien cette fois.',
    cannabisWhy: 'Penser clairement et être pleinement moi-même.',
    cannabisNote: 'Vieux amis, vieille habitude. Je sais que je peux y arriver.',
  },
};

function iso(ms: number): string {
  return new Date(ms).toISOString();
}

/**
 * A fully-formed sample journey so the app can be explored before entering
 * real data. Everything is calculated relative to "now" so timers always tick.
 */
export function createDemoState(now: number = Date.now(), language: Language = getLanguage()): AppState {
  const copy = DEMO_COPY[language];
  const alcoholStart = now - (47 * DAY_MS + 6 * HOUR_MS + 22 * MINUTE_MS);
  const alcoholBefore = alcoholStart - (112 * DAY_MS + 9 * HOUR_MS);
  const alcoholBeforeThatStart = alcoholBefore - 34 * DAY_MS;
  const nicotineStart = now - (12 * DAY_MS + 3 * HOUR_MS + 47 * MINUTE_MS);
  const cannabisStart = now - (7 * HOUR_MS + 18 * MINUTE_MS + 40 * 1_000);

  const counters: Counter[] = [
    {
      id: 'demo-alcohol',
      substanceId: 'alcohol',
      name: substanceName('alcohol', language),
      icon: 'wine',
      color: 'amber',
      startedAt: iso(alcoholStart),
      createdAt: iso(alcoholBeforeThatStart),
      dailySpend: 14,
      why: copy.alcoholWhy,
      resets: [
        {
          id: 'demo-reset-alcohol-2',
          at: iso(alcoholBefore),
          previousStart: iso(alcoholBeforeThatStart),
          previousStreakMs: 34 * DAY_MS,
          note: copy.alcoholSecondNote,
        },
        {
          id: 'demo-reset-alcohol-1',
          at: iso(alcoholStart),
          previousStart: iso(alcoholBefore),
          previousStreakMs: 112 * DAY_MS + 9 * HOUR_MS,
          note: copy.alcoholFirstNote,
        },
      ],
    },
    {
      id: 'demo-nicotine',
      substanceId: 'nicotine',
      name: substanceName('nicotine', language),
      icon: 'cigarette',
      color: 'teal',
      startedAt: iso(nicotineStart),
      createdAt: iso(nicotineStart - 21 * DAY_MS),
      dailySpend: 10,
      why: copy.nicotineWhy,
      resets: [
        {
          id: 'demo-reset-nicotine-1',
          at: iso(nicotineStart),
          previousStart: iso(nicotineStart - (21 * DAY_MS + 4 * HOUR_MS + 30 * MINUTE_MS)),
          previousStreakMs: 21 * DAY_MS + 4 * HOUR_MS + 30 * MINUTE_MS,
          note: copy.nicotineNote,
        },
      ],
    },
    {
      id: 'demo-cannabis',
      substanceId: 'cannabis',
      name: substanceName('cannabis', language),
      icon: 'leaf',
      color: 'moss',
      startedAt: iso(cannabisStart),
      createdAt: iso(cannabisStart - 34 * DAY_MS),
      dailySpend: 8,
      why: copy.cannabisWhy,
      resets: [
        {
          id: 'demo-reset-cannabis-1',
          at: iso(cannabisStart),
          previousStart: iso(cannabisStart - (34 * DAY_MS + 2 * HOUR_MS)),
          previousStreakMs: 34 * DAY_MS + 2 * HOUR_MS,
          note: copy.cannabisNote,
        },
      ],
    },
  ];

  const pledges: Record<string, string> = {};
  const today = new Date(now);
  today.setHours(12, 0, 0, 0);
  for (let i = 1; i <= 5; i += 1) {
    const day = addDays(today, -i);
    pledges[dateKey(day)] = day.toISOString();
  }

  return {
    counters,
    settings: { onboarded: true, name: 'Sam', currency: 'USD', isDemo: true, language },
    pledges,
  };
}

function normalizeReset(raw: unknown): ResetEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || typeof r.at !== 'string' || !Number.isFinite(new Date(r.at).getTime())) {
    return null;
  }
  const previousStart =
    typeof r.previousStart === 'string' && Number.isFinite(new Date(r.previousStart).getTime())
      ? r.previousStart
      : r.at;
  const previousStreakMs =
    typeof r.previousStreakMs === 'number' && Number.isFinite(r.previousStreakMs)
      ? Math.max(0, r.previousStreakMs)
      : 0;
  return {
    id: r.id,
    at: r.at,
    previousStart,
    previousStreakMs,
    note: typeof r.note === 'string' && r.note.trim() ? r.note.trim() : undefined,
  };
}

function normalizeCounter(raw: unknown): Counter | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Record<string, unknown>;
  if (typeof c.id !== 'string' || typeof c.name !== 'string' || typeof c.startedAt !== 'string') return null;
  if (!Number.isFinite(new Date(c.startedAt).getTime())) return null;

  const icon = ICON_KEYS.includes(c.icon as IconKey) ? (c.icon as IconKey) : 'sparkles';
  const color = COLOR_KEYS.includes(c.color as ColorKey) ? (c.color as ColorKey) : 'pine';
  const resets = Array.isArray(c.resets)
    ? c.resets.map(normalizeReset).filter((r): r is ResetEntry => r !== null)
    : [];
  const dailySpend =
    typeof c.dailySpend === 'number' && Number.isFinite(c.dailySpend) && c.dailySpend > 0 ? c.dailySpend : undefined;

  return {
    id: c.id,
    substanceId: typeof c.substanceId === 'string' ? c.substanceId : undefined,
    name: c.name.trim() || 'My counter',
    icon,
    color,
    startedAt: c.startedAt,
    createdAt: typeof c.createdAt === 'string' && Number.isFinite(new Date(c.createdAt).getTime())
      ? c.createdAt
      : c.startedAt,
    dailySpend,
    why: typeof c.why === 'string' && c.why.trim() ? c.why.trim() : undefined,
    resets,
  };
}

export function normalizeState(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawSettings = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Partial<Settings>;
  const counters = Array.isArray(obj.counters)
    ? obj.counters.map(normalizeCounter).filter((c): c is Counter => c !== null)
    : [];
  const pledges: Record<string, string> = {};
  if (obj.pledges && typeof obj.pledges === 'object') {
    for (const [key, value] of Object.entries(obj.pledges as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && typeof value === 'string') pledges[key] = value;
    }
  }
  return {
    counters,
    settings: {
      onboarded: Boolean(rawSettings.onboarded),
      name: typeof rawSettings.name === 'string' ? rawSettings.name.slice(0, 24) : '',
      currency: typeof rawSettings.currency === 'string' ? rawSettings.currency : 'USD',
      isDemo: Boolean(rawSettings.isDemo),
      language: isLanguage(rawSettings.language) ? rawSettings.language : 'en',
    },
    pledges,
  };
}

export function loadState(): AppState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode, full quota). The app still works for this session.
  }
}

export function longestStreakMs(counter: Counter, now: number): number {
  const current = Math.max(0, now - parseTime(counter.startedAt));
  return counter.resets.reduce((best, r) => Math.max(best, r.previousStreakMs), current);
}

export function totalSaved(counters: Counter[], now: number): number {
  return counters.reduce((sum, c) => {
    if (!c.dailySpend) return sum;
    return sum + Math.max(0, now - parseTime(c.startedAt)) / DAY_MS * c.dailySpend;
  }, 0);
}
