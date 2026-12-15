import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { Recipe } from './types.js';
import { DIABETES_RECIPES } from './seedRecipes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const RECIPES_FILE = path.join(DATA_DIR, 'recipes.json');

export class Database {
  private readonly dataDir: string;
  private readonly recipesFile: string;
  private readonly seedOnInitialize: boolean;

  /**
   * @param options.dataDir        Directory used for recipes.json (defaults to server/data)
   * @param options.seedOnInitialize Seed with the bundled recipes when the file is missing/empty
   */
  constructor(options: { dataDir?: string; seedOnInitialize?: boolean } = {}) {
    this.dataDir = options.dataDir || DATA_DIR;
    this.recipesFile = path.join(this.dataDir, 'recipes.json');
    this.seedOnInitialize = options.seedOnInitialize !== false;
  }

  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });

      try {
        const stats = await fs.stat(this.recipesFile);
        if (stats.size > 0) {
          // File exists and has content
          return;
        }
      } catch {
        // File doesn't exist
      }

      if (!this.seedOnInitialize) {
        await this.writeRecipes([]);
        return;
      }

      // Initialize with seed recipes
      await this.writeRecipes(this.seedRecipesWithMetadata());
      console.log(`✓ Initialized database with ${DIABETES_RECIPES.length} recipes`);
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  private seedRecipesWithMetadata(): Recipe[] {
    return DIABETES_RECIPES.map(recipe => ({
      ...recipe,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
  }

  private async readRecipes(): Promise<Recipe[]> {
    try {
      const data = await fs.readFile(this.recipesFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading recipes:', error);
      return [];
    }
  }

  private async writeRecipes(recipes: Recipe[]): Promise<void> {
    try {
      await fs.writeFile(this.recipesFile, JSON.stringify(recipes, null, 2));
    } catch (error) {
      console.error('Error writing recipes:', error);
      throw error;
    }
  }

  async getAllRecipes(): Promise<Recipe[]> {
    return this.readRecipes();
  }

  async getRecipeById(id: string): Promise<Recipe | null> {
    const recipes = await this.readRecipes();
    return recipes.find(r => r.id === id) || null;
  }

  async createRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<Recipe> {
    const recipes = await this.readRecipes();
    const now = new Date().toISOString();

    const newRecipe: Recipe = {
      ...recipe,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };

    recipes.push(newRecipe);
    await this.writeRecipes(recipes);
    return newRecipe;
  }

  async updateRecipe(id: string, updates: Partial<Omit<Recipe, 'id' | 'createdAt'>>): Promise<Recipe | null> {
    const recipes = await this.readRecipes();
    const index = recipes.findIndex(r => r.id === id);

    if (index === -1) return null;

    const updatedRecipe: Recipe = {
      ...recipes[index],
      ...updates,
      id: recipes[index].id,
      createdAt: recipes[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    recipes[index] = updatedRecipe;
    await this.writeRecipes(recipes);
    return updatedRecipe;
  }

  async deleteRecipe(id: string): Promise<boolean> {
    const recipes = await this.readRecipes();
    const filtered = recipes.filter(r => r.id !== id);

    if (filtered.length === recipes.length) return false;

    await this.writeRecipes(filtered);
    return true;
  }

  async searchRecipes(keyword?: string, tags?: string[]): Promise<Recipe[]> {
    const recipes = await this.readRecipes();

    return recipes.filter(recipe => {
      let matches = true;

      if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        matches = matches && (
          recipe.name.toLowerCase().includes(lowerKeyword) ||
          recipe.description.toLowerCase().includes(lowerKeyword) ||
          recipe.ingredients.some(ing => ing.toLowerCase().includes(lowerKeyword))
        );
      }

      if (tags && tags.length > 0) {
        matches = matches && tags.some(tag => recipe.tags.includes(tag));
      }

      return matches;
    });
  }
}

export const db = new Database();
