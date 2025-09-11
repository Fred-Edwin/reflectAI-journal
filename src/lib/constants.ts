// src/lib/constants.ts

export const MOOD_COLORS = {
  1: 'bg-red-500',
  2: 'bg-orange-500', 
  3: 'bg-yellow-500',
  4: 'bg-green-500',
  5: 'bg-blue-500'
} as const

export const MOOD_LABELS = {
  1: 'Challenging',
  2: 'Neutral',
  3: 'Positive', 
  4: 'Excellent',
  5: 'Outstanding'
} as const

export const MOOD_DESCRIPTIONS = {
  1: 'Facing difficulties',
  2: 'Steady state',
  3: 'Making progress',
  4: 'High performance',
  5: 'Peak momentum'
} as const