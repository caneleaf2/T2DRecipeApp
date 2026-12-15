export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  servings: number;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  nutritionInfo: {
    calories: number;
    carbs: number; // in grams
    protein: number; // in grams
    fat: number; // in grams
    fiber: number; // in grams
    sugar: number; // in grams
  };
  diabetesFriendly: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SearchQuery {
  keyword?: string;
  tags?: string[];
  difficulty?: string;
  maxPrepTime?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
