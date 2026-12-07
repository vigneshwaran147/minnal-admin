export const C = {
  navy: '#17206B',
  orange: '#F47B20',
  ink: '#161A3A',
  muted: '#5B5870',
  ground: '#FAF6EE',
  border: '#E9E1D2',
  peach: '#FDE3CC',
  card: '#FFFFFF',
  sand: '#F1ECE0',
  gold: '#E8B64A',
  lav: '#E4E7FA',
};

export const PILL = {
  new: { bg: '#E4E7FA', fg: '#17206B' },
  cook: { bg: '#FDE3CC', fg: '#8F3F04' },
  packed: { bg: '#F4E9C7', fg: '#6B4A00' },
  done: { bg: '#DCF1EE', fg: '#0B5A52' },
  late: { bg: '#FCE4EC', fg: '#8C1238' },
} as const;

export type PillKind = keyof typeof PILL;
