import { projects } from './projects';
import { experience } from './experience';

/* The catalogue's drawers, in reading order. The letter is the call-number
   prefix and the section's #hash; each record is #<letter><n>, e.g. #g1. */
export const drawers = [
  { id: 'g', letter: 'G', label: 'Graphics & systems', count: projects.length },
  { id: 'p', letter: 'P', label: 'Publication', count: 1 },
  { id: 'w', letter: 'W', label: 'Work', count: experience.length },
  { id: 'e', letter: 'E', label: 'Education', count: 1 },
  { id: 'c', letter: 'C', label: 'Currently', count: 1 },
  { id: 'r', letter: 'R', label: 'Reference desk', count: 1 },
] as const;

export const call = (letter: string, n: number) => `${letter}.${n}`;
export const anchor = (letter: string, n: number) => `${letter.toLowerCase()}${n}`;
