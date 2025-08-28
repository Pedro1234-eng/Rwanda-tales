import type { AgeGroup, Language, StoryLength } from './types';

export const AGE_GROUPS: { value: AgeGroup; label: string }[] = [
  { value: 'P1-P3', label: 'P1-P3 (ages 6-9)' },
  { value: 'P4-P6', label: 'P4-P6 (ages 9-12)' },
];

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'English', label: 'English' },
  { value: 'French', label: 'French' },
  { value: 'Portuguese', label: 'Portuguese' },
];

export const STORY_LENGTHS: { value: StoryLength; label: string }[] = [
  { value: 'Short', label: 'Short (~300 words)' },
  { value: 'Medium', label: 'Medium (~500-700 words)' },
  { value: 'Long', label: 'Long (~1000+ words)' },
];