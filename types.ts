
export interface StorySegment {
  text: string;
  imageUrl: string;
}

export interface StoryResponse {
  story_part: string;
  choices: [string, string, string];
}

export enum AppStep {
  INPUT,
  STORY,
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
}

export interface SavedStoryState {
  appStep: AppStep;
  protagonistName: string;
  setting: string;
  storyHistory: StorySegment[];
  choices: string[];
  difficulty: Difficulty;
}