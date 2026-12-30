import type { Counter, Language, SubstanceTemplate } from '../types';
import { getLanguage } from '../i18n';

export const SUBSTANCES: SubstanceTemplate[] = [
  {
    id: 'alcohol',
    name: 'Alcohol',
    icon: 'wine',
    color: 'amber',
    category: 'substance',
  },
  {
    id: 'nicotine',
    name: 'Nicotine',
    icon: 'cigarette',
    color: 'teal',
    category: 'substance',
  },
  {
    id: 'vaping',
    name: 'Vaping',
    icon: 'wind',
    color: 'ocean',
    category: 'substance',
  },
  {
    id: 'cannabis',
    name: 'Cannabis',
    icon: 'leaf',
    color: 'moss',
    category: 'substance',
  },
  {
    id: 'cocaine',
    name: 'Cocaine',
    icon: 'flask',
    color: 'rose',
    category: 'substance',
  },
  {
    id: 'opioids',
    name: 'Opioids',
    icon: 'pill',
    color: 'plum',
    category: 'substance',
  },
  {
    id: 'benzodiazepines',
    name: 'Benzodiazepines',
    icon: 'tablets',
    color: 'indigo',
    category: 'substance',
  },
  {
    id: 'gambling',
    name: 'Gambling',
    icon: 'dices',
    color: 'gold',
    category: 'habit',
  },
  {
    id: 'pornography',
    name: 'Pornography',
    icon: 'eyeOff',
    color: 'slate',
    category: 'habit',
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    icon: 'coffee',
    color: 'clay',
    category: 'habit',
  },
  {
    id: 'sugar',
    name: 'Sugar',
    icon: 'candy',
    color: 'berry',
    category: 'habit',
  },
  {
    id: 'social-media',
    name: 'Social media',
    icon: 'smartphone',
    color: 'ocean',
    category: 'habit',
  },
];

export function findSubstance(id?: string): SubstanceTemplate | undefined {
  if (!id) return undefined;
  return SUBSTANCES.find((s) => s.id === id);
}

const SUBSTANCE_NAMES: Record<Language, Record<string, string>> = {
  en: {
    alcohol: 'Alcohol',
    nicotine: 'Nicotine',
    vaping: 'Vaping',
    cannabis: 'Cannabis',
    cocaine: 'Cocaine',
    opioids: 'Opioids',
    benzodiazepines: 'Benzodiazepines',
    gambling: 'Gambling',
    pornography: 'Pornography',
    caffeine: 'Caffeine',
    sugar: 'Sugar',
    'social-media': 'Social media',
  },
  de: {
    alcohol: 'Alkohol',
    nicotine: 'Nikotin',
    vaping: 'Dampfen',
    cannabis: 'Cannabis',
    cocaine: 'Kokain',
    opioids: 'Opioide',
    benzodiazepines: 'Benzodiazepine',
    gambling: 'Glücksspiel',
    pornography: 'Pornografie',
    caffeine: 'Koffein',
    sugar: 'Zucker',
    'social-media': 'Soziale Medien',
  },
  fr: {
    alcohol: 'Alcool',
    nicotine: 'Nicotine',
    vaping: 'Vapotage',
    cannabis: 'Cannabis',
    cocaine: 'Cocaïne',
    opioids: 'Opioïdes',
    benzodiazepines: 'Benzodiazépines',
    gambling: 'Jeux d’argent',
    pornography: 'Pornographie',
    caffeine: 'Caféine',
    sugar: 'Sucre',
    'social-media': 'Réseaux sociaux',
  },
};

const CATEGORY_TEXT: Record<Language, Record<SubstanceTemplate['category'], string>> = {
  en: {
    substance: 'Substances',
    habit: 'Habits & behaviours',
  },
  de: {
    substance: 'Substanzen',
    habit: 'Gewohnheiten & Verhalten',
  },
  fr: {
    substance: 'Substances',
    habit: 'Habitudes & comportements',
  },
};

/** Localised template name for the active (or given) language. */
export function substanceName(
  templateOrId: SubstanceTemplate | string,
  lang: Language = getLanguage(),
): string {
  const template = typeof templateOrId === 'string' ? findSubstance(templateOrId) : templateOrId;
  if (!template) return typeof templateOrId === 'string' ? templateOrId : templateOrId.name;
  return SUBSTANCE_NAMES[lang][template.id] ?? template.name;
}

export function categoryLabel(
  category: SubstanceTemplate['category'],
  lang: Language = getLanguage(),
): string {
  return CATEGORY_TEXT[lang][category];
}

function templateMatchesName(templateId: string, name: string): boolean {
  return Object.values(SUBSTANCE_NAMES).some((names) => names[templateId] === name);
}

/**
 * Display name for a counter. Built-in counters follow the active language
 * unless the user gave them a personal name.
 */
export function displayCounterName(
  counter: Pick<Counter, 'name' | 'substanceId'>,
  lang: Language = getLanguage(),
): string {
  if (!counter.substanceId) return counter.name;
  const template = findSubstance(counter.substanceId);
  if (!template || !templateMatchesName(template.id, counter.name)) return counter.name;
  return substanceName(template, lang);
}
