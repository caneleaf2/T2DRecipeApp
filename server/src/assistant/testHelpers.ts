import type Anthropic from '@anthropic-ai/sdk';
import type { Recipe } from '../types.js';
import type { RecipeCatalog } from './tools.js';

export function makeRecipe(overrides: Partial<Recipe> = {}): Recipe {
  return {
    id: 'recipe-1',
    name: 'Grilled Chicken',
    description: 'A simple chicken dish',
    ingredients: ['chicken breast', 'herbs'],
    instructions: ['Season', 'Grill'],
    servings: 2,
    prepTime: 10,
    cookTime: 20,
    difficulty: 'easy',
    tags: ['chicken', 'low-carb'],
    nutritionInfo: { calories: 285, carbs: 5, protein: 40, fat: 12, fiber: 1, sugar: 1 },
    diabetesFriendly: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

export class FakeCatalog implements RecipeCatalog {
  constructor(private readonly recipes: Recipe[]) {}

  async getAllRecipes(): Promise<Recipe[]> {
    return this.recipes;
  }

  async getRecipeById(id: string): Promise<Recipe | null> {
    return this.recipes.find(recipe => recipe.id === id) ?? null;
  }

  async searchRecipes(keyword?: string, tags?: string[]): Promise<Recipe[]> {
    return this.recipes.filter(recipe => {
      let matches = true;
      if (keyword) {
        const lower = keyword.toLowerCase();
        matches =
          matches &&
          (recipe.name.toLowerCase().includes(lower) ||
            recipe.description.toLowerCase().includes(lower) ||
            recipe.ingredients.some(ingredient => ingredient.toLowerCase().includes(lower)));
      }
      if (tags && tags.length > 0) {
        matches = matches && tags.some(tag => recipe.tags.includes(tag));
      }
      return matches;
    });
  }
}

export function textBlock(text: string): Anthropic.TextBlock {
  return { type: 'text', text, citations: null } as Anthropic.TextBlock;
}

export function toolUseBlock(
  id: string,
  name: string,
  input: Record<string, unknown>
): Anthropic.ToolUseBlock {
  return { type: 'tool_use', id, name, input } as Anthropic.ToolUseBlock;
}

export function makeModelMessage(
  content: Anthropic.ContentBlock[],
  stopReason: Anthropic.Message['stop_reason'],
  inputTokens = 10,
  outputTokens = 5
): Anthropic.Message {
  return {
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'test-model',
    content,
    stop_reason: stopReason,
    stop_sequence: null,
    usage: { input_tokens: inputTokens, output_tokens: outputTokens },
  } as unknown as Anthropic.Message;
}
