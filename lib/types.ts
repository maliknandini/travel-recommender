export interface QuizQuestion {
  id: string;
  category: string;
  optionA: {
    label: string;
    icon: string;
    traits: string[];
  };
  optionB: {
    label: string;
    icon: string;
    traits: string[];
  };
}

export interface QuizAnswer {
  questionId: string;
  choice: "A" | "B";
  traits: string[];
}

export interface UserPreferences {
  traits: string[];
  answers: QuizAnswer[];
}

export interface Recommendation {
  name: string;
  type: string;
  score: number;
  description: string;
  reasoning: string;
  address?: string;
  distance?: string;
  tags: string[];
}

export interface LocationInfo {
  latitude: number;
  longitude: number;
  city?: string;
  neighborhood?: string;
  country?: string;
  displayName?: string;
}
