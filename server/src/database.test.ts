import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { Database } from './database.js';
import { DIABETES_RECIPES } from './seedRecipes.js';
import type { Recipe } from './types.js';

type NewRecipe = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;

function makeRecipe(name: string, overrides: Partial<NewRecipe> = {}): NewRecipe {
  return {
    name,
    description: `${name} description`,
    ingredients: ['water', 'salt'],
    instructions: ['Mix', 'Serve'],
    servings: 2,
    prepTime: 5,
    cookTime: 10,
    difficulty: 'easy',
    tags: ['test', 'low-carb'],
    nutritionInfo: { calories: 100, carbs: 5, protein: 8, fat: 3, fiber: 1, sugar: 1 },
    diabetesFriendly: true,
    ...overrides,
  };
}

describe('Database', () => {
  let dataDir: string;

  beforeEach(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), 'recipe-db-test-'));
  });

  afterEach(async () => {
    await rm(dataDir, { recursive: true, force: true });
  });

  it('seeds the bundled recipes when initialized on an empty directory', async () => {
    const db = new Database({ dataDir });
    await db.initialize();

    const recipes = await db.getAllRecipes();
    assert.equal(recipes.length, DIABETES_RECIPES.length);
    assert.ok(recipes.every(r => Array.isArray(r.ingredients)));
    assert.ok(recipes.every(r => Array.isArray(r.instructions)));
    assert.ok(recipes.every(r => Array.isArray(r.tags)));
    assert.ok(recipes.every(r => r.id && r.createdAt && r.updatedAt));
  });

  it('writes an empty collection when seedOnInitialize is false', async () => {
    const db = new Database({ dataDir, seedOnInitialize: false });
    await db.initialize();
    assert.deepEqual(await db.getAllRecipes(), []);
  });

  it('persists recipes across Database instances', async () => {
    const first = new Database({ dataDir, seedOnInitialize: false });
    await first.initialize();
    await first.createRecipe(makeRecipe('Persisted'));

    const second = new Database({ dataDir, seedOnInitialize: false });
    await second.initialize();
    const recipes = await second.getAllRecipes();
    assert.equal(recipes.length, 1);
    assert.equal(recipes[0].name, 'Persisted');
  });

  it('updateRecipe preserves id/createdAt and sets updatedAt', async () => {
    const db = new Database({ dataDir, seedOnInitialize: false });
    await db.initialize();
    const created = await db.createRecipe(makeRecipe('Before'));

    const updated = await db.updateRecipe(created.id, { name: 'After', servings: 6 });
    assert.equal(updated?.name, 'After');
    assert.equal(updated?.servings, 6);
    assert.equal(updated?.id, created.id);
    assert.equal(updated?.createdAt, created.createdAt);
    assert.ok(updated?.updatedAt);
  });

  it('returns null when updating a missing recipe', async () => {
    const db = new Database({ dataDir, seedOnInitialize: false });
    await db.initialize();
    assert.equal(await db.updateRecipe('missing', { name: 'X' }), null);
  });

  it('deleteRecipe removes a recipe and reports whether it existed', async () => {
    const db = new Database({ dataDir, seedOnInitialize: false });
    await db.initialize();
    const created = await db.createRecipe(makeRecipe('Gone'));

    assert.equal(await db.deleteRecipe(created.id), true);
    assert.equal(await db.deleteRecipe(created.id), false);
    assert.deepEqual(await db.getAllRecipes(), []);
  });

  it('getRecipeById finds a recipe or returns null', async () => {
    const db = new Database({ dataDir, seedOnInitialize: false });
    await db.initialize();
    const created = await db.createRecipe(makeRecipe('Lookup'));

    assert.equal((await db.getRecipeById(created.id))?.name, 'Lookup');
    assert.equal(await db.getRecipeById('missing'), null);
  });
});
