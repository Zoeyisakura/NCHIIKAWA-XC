export type CharacterId = 'hachiware' | 'chiikawa' | 'usagi' | 'momonga' | 'kurimanju' | 'guben';

export interface ModuleConfig {
  id: CharacterId;
  name: string;
  category: string;
  color: string;
  bgGradient: string;
  textColor: string;
  buttonColor: string;
  description: string;
  imageUrl: string;
}

export interface Question {
  id: number;
  type: string;
  material?: string; // For Data Analysis or Reading Comprehension context
  question: string;
  options: string[];
  correctAnswer: number; // 0-3 index
  explanation: string;
}

export interface LevelData {
  module: CharacterId;
  levelIndex: number; // 1-based
  questions: Question[];
}

export interface UserProgress {
  // Map of CharacterId -> Max Unlocked Level (starts at 1)
  unlockedLevels: Record<CharacterId, number>;
  // Map of CharacterId -> Level -> Best Score (0-100)
  scores: Record<string, number>; // key format: "charId-levelIndex"
}

export enum AppState {
  HOME,
  MODULE_SELECT,
  LEVEL_SELECT,
  PLAYING,
  RESULT
}