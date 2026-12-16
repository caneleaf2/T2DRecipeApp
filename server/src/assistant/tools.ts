import type Anthropic from '@anthropic-ai/sdk';
import { ASSISTANT_LIMITS } from '../config.js';
import type { Recipe, AssistantRecipeSummary } from '../types.js';

export interface RecipeCatalog {
  getAllRecipes(): Promise<Recipe[]>;
  getRecipeById(id: string): Promise<Recipe | null>;
  searchRecipes(keyword?: string, tags?: string[]): Promise<Recipe[]>;
}

export interface PresentedRecipeStore {
  recipes: Recipe[];
  ids: Set<string>;
}

export function createPresentedRecipeStore(): PresentedRecipeStore {
  return { recipes: [], ids: new Set<string>() };
}

export function toAssistantRecipeSummary(recipe: Recipe): AssistantRecipeSummary {
  return {
    id: recipe.id,
    name: recipe.name,
    description: recipe.description,
    tags: [...recipe.tags],
    difficulty: recipe.difficulty,
    nutritionInfo: { ...recipe.nutritionInfo },
  };
}

export interface ToolExecutionResult {
  content: string;
  isError: boolean;
}

export interface CatalogToolbox {
  definitions: Anthropic.Tool[];
  execute(
    name: string,
    input: unknown,
    presented: PresentedRecipeStore
  ): Promise<ToolExecutionResult>;
}

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function success(value: unknown): ToolExecutionResult {
  return { content: JSON.stringify(value), isError: false };
}

function failure(message: string): ToolExecutionResult {
  return { content: JSON.stringify({ error: message }), isError: true };
}

function parseSearchInput(input: unknown): Parsed<{ keyword?: string; tags?: string[] }> {
  if (!isRecord(input)) {
    return { ok: false, error: 'Input must be an object.' };
  }

  let keyword: string | undefined;
  if (input.keyword !== undefined) {
    if (typeof input.keyword !== 'string') {
      return { ok: false, error: 'keyword must be a string.' };
    }
    const trimmed = input.keyword.trim();
    if (trimmed.length > 200) {
      return { ok: false, error: 'keyword must be at most 200 characters.' };
    }
    keyword = trimmed || undefined;
  }

  let tags: string[] | undefined;
  if (input.tags !== undefined) {
    if (!Array.isArray(input.tags) || input.tags.length > 10) {
      return { ok: false, error: 'tags must be an array of at most 10 strings.' };
    }

    const cleaned: string[] = [];
    for (const tag of input.tags) {
      if (typeof tag !== 'string') {
        return { ok: false, error: 'Every tag must be a string.' };
      }
      const trimmed = tag.trim();
      if (trimmed.length > 40) {
        return { ok: false, error: 'Each tag must be at most 40 characters.' };
      }
      if (trimmed && !cleaned.includes(trimmed)) cleaned.push(trimmed);
    }
    tags = cleaned.length > 0 ? cleaned : undefined;
  }

  return { ok: true, value: { keyword, tags } };
}

function parseGetRecipeInput(input: unknown): Parsed<{ id: string }> {
  if (!isRecord(input) || typeof input.id !== 'string') {
    return { ok: false, error: 'id is required and must be a string.' };
  }

  const id = input.id.trim();
  if (!id || id.length > 200) {
    return { ok: false, error: 'id must be a non-empty string of at most 200 characters.' };
  }

  return { ok: true, value: { id } };
}

function parsePresentRecipesInput(input: unknown): Parsed<{ recipeIds: string[] }> {
  if (!isRecord(input) || !Array.isArray(input.recipeIds)) {
    return { ok: false, error: 'recipeIds is required and must be an array.' };
  }

  if (
    input.recipeIds.length === 0 ||
    input.recipeIds.length > ASSISTANT_LIMITS.maxPresentedRecipes
  ) {
    return {
      ok: false,
      error: `recipeIds must contain between 1 and ${ASSISTANT_LIMITS.maxPresentedRecipes} IDs.`,
    };
  }

  const recipeIds: string[] = [];
  for (const id of input.recipeIds) {
    if (typeof id !== 'string') {
      return { ok: false, error: 'Every recipe ID must be a string.' };
    }
    const trimmed = id.trim();
    if (!trimmed || trimmed.length > 200) {
      return { ok: false, error: 'Recipe IDs must be non-empty strings of at most 200 characters.' };
    }
    recipeIds.push(trimmed);
  }

  return { ok: true, value: { recipeIds: [...new Set(recipeIds)] } };
}

function compactRecipe(recipe: Recipe) {
  return {
    id: recipe.id,
    name: recipe.name,
    description: recipe.description,
    ingredients: recipe.ingredients,
    instructions: recipe.instructions,
    servings: recipe.servings,
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    difficulty: recipe.difficulty,
    tags: recipe.tags,
    nutritionInfo: recipe.nutritionInfo,
    diabetesFriendly: recipe.diabetesFriendly,
  };
}

const toolDefinitions: Anthropic.Tool[] = [
  {
    name: 'search_recipes',
    description:
      'Search the saved diabetes-friendly recipe catalog. The keyword matches recipe names, descriptions, and ingredients. Tags match any of the supplied tags. Returns compact summaries with recipe IDs; call get_recipe to inspect full ingredients and instructions, and call present_recipes to show cards for recipes you recommend.',
    input_schema: {
      type: 'object',
      properties: {
        keyword: {
          type: 'string',
          description: 'Optional search text, for example "chicken" or "soup".',
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional tags; a recipe matches if it has at least one of these tags.',
        },
      },
    },
  },
  {
    name: 'get_recipe',
    description:
      'Get the complete saved recipe for one catalog ID, including ingredients, instructions, servings, times, tags, and per-serving nutrition. Use IDs returned by search_recipes.',
    input_schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The recipe ID returned by search_recipes.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'present_recipes',
    description:
      'Show verified recipe cards under your answer in the app. Pass up to 6 IDs of saved recipes that you are recommending or discussing. Only use IDs returned by search_recipes or get_recipe; IDs that do not exist in the catalog are ignored.',
    input_schema: {
      type: 'object',
      properties: {
        recipeIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Recipe IDs to display as cards, in the order they should appear.',
        },
      },
      required: ['recipeIds'],
    },
  },
];

export function createCatalogTools(catalog: RecipeCatalog): CatalogToolbox {
  async function execute(
    name: string,
    input: unknown,
    presented: PresentedRecipeStore
  ): Promise<ToolExecutionResult> {
    try {
      switch (name) {
        case 'search_recipes': {
          const parsed = parseSearchInput(input);
          if (!parsed.ok) return failure(parsed.error);

          const matches = await catalog.searchRecipes(parsed.value.keyword, parsed.value.tags);
          const returned = matches.slice(0, ASSISTANT_LIMITS.maxSearchResults);
          return success({
            totalMatches: matches.length,
            returned: returned.length,
            recipes: returned.map(recipe => ({
              id: recipe.id,
              name: recipe.name,
              description: recipe.description,
              tags: recipe.tags,
              servings: recipe.servings,
              prepTime: recipe.prepTime,
              cookTime: recipe.cookTime,
              difficulty: recipe.difficulty,
              nutritionInfo: recipe.nutritionInfo,
              diabetesFriendly: recipe.diabetesFriendly,
            })),
          });
        }

        case 'get_recipe': {
          const parsed = parseGetRecipeInput(input);
          if (!parsed.ok) return failure(parsed.error);

          const recipe = await catalog.getRecipeById(parsed.value.id);
          if (!recipe) {
            return failure(`Recipe not found for id "${parsed.value.id}".`);
          }
          return success({ recipe: compactRecipe(recipe) });
        }

        case 'present_recipes': {
          const parsed = parsePresentRecipesInput(input);
          if (!parsed.ok) return failure(parsed.error);

          const allRecipes = await catalog.getAllRecipes();
          const byId = new Map(allRecipes.map(recipe => [recipe.id, recipe]));
          const presentedNames: string[] = [];
          const ignoredIds: string[] = [];

          for (const id of parsed.value.recipeIds) {
            const recipe = byId.get(id);
            if (!recipe || presented.ids.has(id)) {
              ignoredIds.push(id);
              continue;
            }
            if (presented.recipes.length >= ASSISTANT_LIMITS.maxPresentedRecipes) {
              ignoredIds.push(id);
              continue;
            }
            presented.ids.add(id);
            presented.recipes.push(recipe);
            presentedNames.push(recipe.name);
          }

          if (presentedNames.length === 0) {
            return failure('No valid recipes were presented. Use IDs returned by search_recipes.');
          }

          return success({ presented: presentedNames, ignoredIds });
        }

        default:
          return failure(`Unknown tool "${name}".`);
      }
    } catch (error) {
      console.error('Assistant tool execution failed:', error);
      return failure('The tool could not complete the request.');
    }
  }

  return {
    definitions: toolDefinitions,
    execute,
  };
}
