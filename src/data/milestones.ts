export interface Milestone {
  id: string;
  /** Duration needed, in milliseconds. */
  ms: number;
  /** Full label, e.g. "1 week". */
  label: string;
  /** Short label for tight spaces. */
  short: string;
  /** Blurb shown on the timeline. */
  blurb: string;
}

const DAY = 24 * 60 * 60 * 1000;

export const MILESTONES: Milestone[] = [
  { id: '24h', ms: 1 * DAY, label: '24 hours', short: '24h', blurb: 'The first full turn of the clock.' },
  { id: '3d', ms: 3 * DAY, label: '3 days', short: '3d', blurb: 'The fog starts to lift.' },
  { id: '1w', ms: 7 * DAY, label: '1 week', short: '1w', blurb: 'Seven clear mornings in a row.' },
  { id: '2w', ms: 14 * DAY, label: '2 weeks', short: '2w', blurb: 'A new rhythm is taking shape.' },
  { id: '30d', ms: 30 * DAY, label: '30 days', short: '30d', blurb: 'A month of choosing yourself.' },
  { id: '60d', ms: 60 * DAY, label: '60 days', short: '60d', blurb: 'Two months of steady steps.' },
  { id: '90d', ms: 90 * DAY, label: '90 days', short: '90d', blurb: 'A season of change.' },
  { id: '180d', ms: 180 * DAY, label: '6 months', short: '6mo', blurb: 'Half a year of clear days.' },
  { id: '1y', ms: 365 * DAY, label: '1 year', short: '1y', blurb: 'A full year, built one day at a time.' },
  { id: '2y', ms: 730 * DAY, label: '2 years', short: '2y', blurb: 'Two years of quiet strength.' },
  { id: '3y', ms: 1095 * DAY, label: '3 years', short: '3y', blurb: 'Three years of rewriting the story.' },
  { id: '5y', ms: 1825 * DAY, label: '5 years', short: '5y', blurb: 'Half a decade of freedom.' },
  { id: '10y', ms: 3650 * DAY, label: '10 years', short: '10y', blurb: 'A decade of clear days.' },
];
