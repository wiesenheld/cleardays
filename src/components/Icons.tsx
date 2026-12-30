import {
  Beer,
  BookOpen,
  Brain,
  Candy,
  Cigarette,
  Coffee,
  Cookie,
  CupSoda,
  Dices,
  Droplets,
  Dumbbell,
  EyeOff,
  Flame,
  FlaskConical,
  Gamepad2,
  Heart,
  Leaf,
  Martini,
  Moon,
  Pill,
  Smartphone,
  Sparkles,
  Sun,
  Tablets,
  Wind,
  Wine,
  type LucideIcon,
} from 'lucide-react';
import type { IconKey } from '../types';
import { t, type TranslationKey } from '../i18n';

export const ICONS: Record<IconKey, LucideIcon> = {
  wine: Wine,
  cigarette: Cigarette,
  wind: Wind,
  leaf: Leaf,
  flask: FlaskConical,
  pill: Pill,
  tablets: Tablets,
  dices: Dices,
  eyeOff: EyeOff,
  coffee: Coffee,
  candy: Candy,
  smartphone: Smartphone,
  sparkles: Sparkles,
  heart: Heart,
  flame: Flame,
  droplets: Droplets,
  moon: Moon,
  dumbbell: Dumbbell,
  gamepad: Gamepad2,
  cookie: Cookie,
  beer: Beer,
  martini: Martini,
  cupSoda: CupSoda,
  brain: Brain,
  bookOpen: BookOpen,
  sun: Sun,
};

export const ICON_KEYS = Object.keys(ICONS) as IconKey[];

/** Localised accessible name for an icon choice. */
export function iconLabel(key: IconKey): string {
  return t(`icon.${key}` as TranslationKey);
}

interface GlyphProps {
  icon: IconKey;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Glyph({ icon, size = 22, strokeWidth = 2, className }: GlyphProps) {
  const Icon = ICONS[icon] ?? Sparkles;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
