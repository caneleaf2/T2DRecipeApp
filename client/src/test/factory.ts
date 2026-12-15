import type { Recipe } from '../types';

export function makeRecipe(overrides: Partial<Recipe> = {}): Recipe {
  return {
    id: '1',
    name: 'Test Recipe',
    description: 'A test recipe',
    ingredients: ['water', 'salt'],
    instructions: ['Mix', 'Serve'],
    servings: 2,
    prepTime: 5,
    cookTime: 10,
    difficulty: 'easy',
    tags: ['test', 'low-carb'],
    nutritionInfo: { calories: 100, carbs: 5, protein: 8, fat: 3, fiber: 1, sugar: 1 },
    diabetesFriendly: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
