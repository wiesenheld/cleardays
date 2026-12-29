import type { SubstanceTemplate } from '../types';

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

export const CATEGORY_LABELS: Record<SubstanceTemplate['category'], string> = {
  substance: 'Substances',
  habit: 'Habits & behaviours',
};
