import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import type http from 'node:http';

import { createApp } from './app.js';
import { db, Database } from './database.js';
import type { ApiResponse, Recipe } from './types.js';

type NewRecipe = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;

let tmpDataDir: string;
let server: http.Server;
let baseUrl: string;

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

async function api<T>(
  method: string,
  pathname: string,
  body?: unknown
): Promise<{ status: number; json: ApiResponse<T> }> {
  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json()) as ApiResponse<T> };
}

before(async () => {
  // Point the shared db instance at a throwaway directory so tests never touch real data.
  tmpDataDir = await mkdtemp(path.join(tmpdir(), 'recipe-api-test-'));
  // Reconfigure the shared singleton so the app under test uses this temp file.
  const tempDb = new Database({ dataDir: tmpDataDir, seedOnInitialize: false });
  for (const key of ['dataDir', 'recipesFile', 'seedOnInitialize'] as const) {
    Object.assign(db, { [key]: (tempDb as unknown as Record<string, unknown>)[key] });
  }
  await db.initialize();

  server = createApp();
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

beforeEach(async () => {
  // Start every test from an empty collection.
  const existing = await db.getAllRecipes();
  for (const recipe of existing) {
    await db.deleteRecipe(recipe.id);
  }
});

after(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
  await rm(tmpDataDir, { recursive: true, force: true });
});

describe('GET /api/recipes', () => {
  it('returns an empty list when no recipes exist', async () => {
    const { status, json } = await api<Recipe[]>('GET', '/api/recipes');
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.deepEqual(json.data, []);
  });

  it('returns all stored recipes', async () => {
    await api('POST', '/api/recipes', makeRecipe('Alpha'));
    await api('POST', '/api/recipes', makeRecipe('Beta'));

    const { status, json } = await api<Recipe[]>('GET', '/api/recipes');
    assert.equal(status, 200);
    assert.equal(json.data?.length, 2);
    assert.deepEqual(
      json.data?.map(r => r.name).sort(),
      ['Alpha', 'Beta']
    );
  });
});

describe('POST /api/recipes', () => {
  it('creates a recipe with generated id and timestamps', async () => {
    const { status, json } = await api<Recipe>('POST', '/api/recipes', makeRecipe('New Dish'));
    assert.equal(status, 201);
    assert.equal(json.success, true);
    assert.ok(json.data?.id);
    assert.ok(json.data?.createdAt);
    assert.ok(json.data?.updatedAt);
    assert.equal(json.data?.name, 'New Dish');

    const persisted = await api<Recipe[]>('GET', '/api/recipes');
    assert.equal(persisted.json.data?.length, 1);
  });
});

describe('GET /api/recipes/:id', () => {
  it('returns a single recipe by id', async () => {
    const created = await api<Recipe>('POST', '/api/recipes', makeRecipe('Lookup'));
    const id = created.json.data!.id;

    const { status, json } = await api<Recipe>('GET', `/api/recipes/${id}`);
    assert.equal(status, 200);
    assert.equal(json.data?.id, id);
    assert.equal(json.data?.name, 'Lookup');
  });

  it('returns 404 for an unknown id', async () => {
    const { status, json } = await api<Recipe>('GET', '/api/recipes/does-not-exist');
    assert.equal(status, 404);
    assert.equal(json.success, false);
    assert.equal(json.error, 'Recipe not found');
  });
});

describe('PUT /api/recipes/:id', () => {
  it('updates fields while preserving id and createdAt', async () => {
    const created = await api<Recipe>('POST', '/api/recipes', makeRecipe('Before'));
    const original = created.json.data!;

    const { status, json } = await api<Recipe>('PUT', `/api/recipes/${original.id}`, {
      name: 'After',
      servings: 6,
    });
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data?.name, 'After');
    assert.equal(json.data?.servings, 6);
    assert.equal(json.data?.id, original.id);
    assert.equal(json.data?.createdAt, original.createdAt);
    assert.notEqual(json.data?.updatedAt, undefined);
  });

  it('returns 404 when updating a missing recipe', async () => {
    const { status, json } = await api<Recipe>('PUT', '/api/recipes/missing', { name: 'X' });
    assert.equal(status, 404);
    assert.equal(json.success, false);
  });
});

describe('DELETE /api/recipes/:id', () => {
  it('deletes an existing recipe', async () => {
    const created = await api<Recipe>('POST', '/api/recipes', makeRecipe('Doomed'));
    const id = created.json.data!.id;

    const del = await api<never>('DELETE', `/api/recipes/${id}`);
    assert.equal(del.status, 200);
    assert.equal(del.json.success, true);

    const after = await api<Recipe>('GET', `/api/recipes/${id}`);
    assert.equal(after.status, 404);
  });

  it('returns 404 when deleting a missing recipe', async () => {
    const { status, json } = await api<never>('DELETE', '/api/recipes/missing');
    assert.equal(status, 404);
    assert.equal(json.success, false);
  });
});

describe('GET /api/recipes/search', () => {
  // Seed after the top-level beforeEach has cleared the collection.
  beforeEach(async () => {
    await api('POST', '/api/recipes', makeRecipe('Garlic Shrimp', { tags: ['fish', 'quick'] }));
    await api('POST', '/api/recipes', makeRecipe('Lemon Chicken', { tags: ['protein'] }));
    await api('POST', '/api/recipes', makeRecipe('Kale Salad', { tags: ['salad', 'quick'] }));
  });

  it('matches by keyword in the name (case-insensitive)', async () => {
    const { status, json } = await api<Recipe[]>('GET', '/api/recipes/search?keyword=shrimp');
    assert.equal(status, 200);
    assert.equal(json.data?.length, 1);
    assert.equal(json.data?.[0].name, 'Garlic Shrimp');
  });

  it('matches by keyword in ingredients', async () => {
    const { json } = await api<Recipe[]>('GET', '/api/recipes/search?keyword=water');
    assert.equal(json.data?.length, 3);
  });

  it('filters by tags', async () => {
    const { json } = await api<Recipe[]>('GET', '/api/recipes/search?tags=quick');
    assert.equal(json.data?.length, 2);
    assert.deepEqual(json.data?.map(r => r.name).sort(), ['Garlic Shrimp', 'Kale Salad']);
  });

  it('combines keyword and tags', async () => {
    const { json } = await api<Recipe[]>(
      'GET',
      '/api/recipes/search?keyword=shrimp&tags=fish'
    );
    assert.equal(json.data?.length, 1);
    assert.equal(json.data?.[0].name, 'Garlic Shrimp');
  });

  it('returns everything when no query is supplied', async () => {
    const { json } = await api<Recipe[]>('GET', '/api/recipes/search');
    assert.equal(json.data?.length, 3);
  });

  it('returns nothing for an unknown tag', async () => {
    const { json } = await api<Recipe[]>('GET', '/api/recipes/search?tags=nonexistent');
    assert.equal(json.data?.length, 0);
  });
});

describe('routing edge cases', () => {
  it('responds to CORS preflight with 204', async () => {
    const res = await fetch(`${baseUrl}/api/recipes`, { method: 'OPTIONS' });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-methods'), 'GET, POST, PUT, DELETE, OPTIONS');
  });

  it('serves a health check', async () => {
    const { status, json } = await api<never>('GET', '/health');
    assert.equal(status, 200);
    assert.equal(json.success, true);
  });

  it('returns 404 for an unknown route', async () => {
    const { status, json } = await api<never>('GET', '/nope');
    assert.equal(status, 404);
    assert.equal(json.error, 'Route not found');
  });
});

describe('error handling', () => {
  it('returns 500 for malformed JSON', async () => {
    const res = await fetch(`${baseUrl}/api/recipes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid json',
    });
    assert.equal(res.status, 500);
    const json = (await res.json()) as ApiResponse<never>;
    assert.equal(json.success, false);
    assert.ok(json.error);
  });
});
