import type { Language } from '../types';
import { getLanguage } from '../i18n';

export interface Milestone {
  id: string;
  /** Duration needed, in milliseconds. */
  ms: number;
}

export interface MilestoneText {
  /** Full label, e.g. "1 week". */
  label: string;
  /** Short label for tight spaces. */
  short: string;
  /** Blurb shown on the timeline. */
  blurb: string;
}

const DAY = 24 * 60 * 60 * 1000;

export const MILESTONES: Milestone[] = [
  { id: '24h', ms: 1 * DAY },
  { id: '3d', ms: 3 * DAY },
  { id: '1w', ms: 7 * DAY },
  { id: '2w', ms: 14 * DAY },
  { id: '30d', ms: 30 * DAY },
  { id: '60d', ms: 60 * DAY },
  { id: '90d', ms: 90 * DAY },
  { id: '180d', ms: 180 * DAY },
  { id: '1y', ms: 365 * DAY },
  { id: '2y', ms: 730 * DAY },
  { id: '3y', ms: 1095 * DAY },
  { id: '5y', ms: 1825 * DAY },
  { id: '10y', ms: 3650 * DAY },
];

const MILESTONE_TEXT: Record<Language, Record<string, MilestoneText>> = {
  en: {
    '24h': { label: '24 hours', short: '24h', blurb: 'The first full turn of the clock.' },
    '3d': { label: '3 days', short: '3d', blurb: 'The fog starts to lift.' },
    '1w': { label: '1 week', short: '1w', blurb: 'Seven clear mornings in a row.' },
    '2w': { label: '2 weeks', short: '2w', blurb: 'A new rhythm is taking shape.' },
    '30d': { label: '30 days', short: '30d', blurb: 'A month of choosing yourself.' },
    '60d': { label: '60 days', short: '60d', blurb: 'Two months of steady steps.' },
    '90d': { label: '90 days', short: '90d', blurb: 'A season of change.' },
    '180d': { label: '6 months', short: '6mo', blurb: 'Half a year of clear days.' },
    '1y': { label: '1 year', short: '1y', blurb: 'A full year, built one day at a time.' },
    '2y': { label: '2 years', short: '2y', blurb: 'Two years of quiet strength.' },
    '3y': { label: '3 years', short: '3y', blurb: 'Three years of rewriting the story.' },
    '5y': { label: '5 years', short: '5y', blurb: 'Half a decade of freedom.' },
    '10y': { label: '10 years', short: '10y', blurb: 'A decade of clear days.' },
  },
  de: {
    '24h': { label: '24 Stunden', short: '24 h', blurb: 'Der erste volle Umlauf der Uhr.' },
    '3d': { label: '3 Tage', short: '3 T', blurb: 'Der Nebel beginnt sich zu lichten.' },
    '1w': { label: '1 Woche', short: '1 W', blurb: 'Sieben klare Morgen in Folge.' },
    '2w': { label: '2 Wochen', short: '2 W', blurb: 'Ein neuer Rhythmus entsteht.' },
    '30d': { label: '30 Tage', short: '30 T', blurb: 'Ein Monat, in dem du dich für dich entscheidest.' },
    '60d': { label: '60 Tage', short: '60 T', blurb: 'Zwei Monate stetiger Schritte.' },
    '90d': { label: '90 Tage', short: '90 T', blurb: 'Eine Jahreszeit des Wandels.' },
    '180d': { label: '6 Monate', short: '6 M', blurb: 'Ein halbes Jahr klare Tage.' },
    '1y': { label: '1 Jahr', short: '1 J', blurb: 'Ein ganzes Jahr, Tag für Tag aufgebaut.' },
    '2y': { label: '2 Jahre', short: '2 J', blurb: 'Zwei Jahre stiller Stärke.' },
    '3y': { label: '3 Jahre', short: '3 J', blurb: 'Drei Jahre, in denen du deine Geschichte neu schreibst.' },
    '5y': { label: '5 Jahre', short: '5 J', blurb: 'Ein halbes Jahrzehnt Freiheit.' },
    '10y': { label: '10 Jahre', short: '10 J', blurb: 'Ein Jahrzehnt klare Tage.' },
  },
  fr: {
    '24h': { label: '24 heures', short: '24 h', blurb: 'Le premier tour complet de l’horloge.' },
    '3d': { label: '3 jours', short: '3 j', blurb: 'Le brouillard commence à se dissiper.' },
    '1w': { label: '1 semaine', short: '1 sem', blurb: 'Sept matins clairs d’affilée.' },
    '2w': { label: '2 semaines', short: '2 sem', blurb: 'Un nouveau rythme prend forme.' },
    '30d': { label: '30 jours', short: '30 j', blurb: 'Un mois à choisir de prendre soin de vous.' },
    '60d': { label: '60 jours', short: '60 j', blurb: 'Deux mois de pas réguliers.' },
    '90d': { label: '90 jours', short: '90 j', blurb: 'Une saison de changement.' },
    '180d': { label: '6 mois', short: '6 mois', blurb: 'Six mois de jours clairs.' },
    '1y': { label: '1 an', short: '1 an', blurb: 'Une année entière, bâtie jour après jour.' },
    '2y': { label: '2 ans', short: '2 ans', blurb: 'Deux ans de force tranquille.' },
    '3y': { label: '3 ans', short: '3 ans', blurb: 'Trois ans à réécrire votre histoire.' },
    '5y': { label: '5 ans', short: '5 ans', blurb: 'Une demi-décennie de liberté.' },
    '10y': { label: '10 ans', short: '10 ans', blurb: 'Une décennie de jours clairs.' },
  },
};

export function milestoneText(milestone: Milestone, lang: Language = getLanguage()): MilestoneText {
  return MILESTONE_TEXT[lang][milestone.id] ?? MILESTONE_TEXT.en[milestone.id];
}
