export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface DifficultyConfig {
  label: string;
  decisionIntervalSec: number;
  passAccuracy: number;
  shootAccuracy: number;
  reactionSpeed: number;
}

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  BEGINNER: {
    label: '初級',
    decisionIntervalSec: 0.75,
    passAccuracy: 0.55,
    shootAccuracy: 0.45,
    reactionSpeed: 0.65
  },
  INTERMEDIATE: {
    label: '中級',
    decisionIntervalSec: 0.42,
    passAccuracy: 0.78,
    shootAccuracy: 0.72,
    reactionSpeed: 0.85
  },
  ADVANCED: {
    label: '上級',
    decisionIntervalSec: 0.22,
    passAccuracy: 0.92,
    shootAccuracy: 0.88,
    reactionSpeed: 1.0
  }
};
