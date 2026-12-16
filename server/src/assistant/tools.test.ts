import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createCatalogTools, createPresentedRecipeStore } from './tools.js';
import { FakeCatalog, makeRecipe } from './testHelpers.js';

function parseContent(result: { content: string }): Record<string, unknown> {
  return JSON.parse(result.content) as Record<string, unknown>;
}

describe('assistant catalog tools', () => {
  it('searches recipes and returns compact summaries without full instructions', async () => {
    const catalog = new FakeCatalog([
      makeRecipe({ id: 'chicken-1', name: 'Grilled Chicken', tags: ['chicken', 'low-carb'] }),
      makeRecipe({
        id: 'salmon-1',
        name: 'Baked Salmon',
        description: 'A lemon fish dish',
        ingredients: ['salmon', 'lemon'],
        tags: ['fish', 'low-carb'],
      }),
    ]);
    const tools = createCatalogTools(catalog);

    const result = await tools.execute(
      'search_recipes',
      { keyword: 'chicken' },
      createPresentedRecipeStore()
    );

    assert.equal(result.isError, false);
    const payload = parseContent(result);
    assert.equal(payload.totalMatches, 1);
    assert.equal(payload.returned, 1);
    const recipes = payload.recipes as Array<Record<string, unknown>>;
    assert.equal(recipes[0].id, 'chicken-1');
    assert.equal(recipes[0].name, 'Grilled Chicken');
    assert.equal('ingredients' in recipes[0], false);
    assert.equal('instructions' in recipes[0], false);
  });

  it('caps search results at 10 while reporting the full match count', async () => {
    const recipes = Array.from({ length: 12 }, (_, index) =>
      makeRecipe({ id: `recipe-${index}`, name: `Chicken Dish ${index}` })
    );
    const tools = createCatalogTools(new FakeCatalog(recipes));

    const result = await tools.execute(
      'search_recipes',
      { keyword: 'chicken' },
      createPresentedRecipeStore()
    );

    const payload = parseContent(result);
    assert.equal(payload.totalMatches, 12);
    assert.equal(payload.returned, 10);
    assert.equal((payload.recipes as unknown[]).length, 10);
  });

  it('rejects invalid search inputs with isError', async () => {
    const tools = createCatalogTools(new FakeCatalog([makeRecipe()]));

    const badKeyword = await tools.execute(
      'search_recipes',
      { keyword: 42 },
      createPresentedRecipeStore()
    );
    assert.equal(badKeyword.isError, true);

    const badTags = await tools.execute(
      'search_recipes',
      { tags: 'low-carb' },
      createPresentedRecipeStore()
    );
    assert.equal(badTags.isError, true);
  });

  it('returns a full recipe for get_recipe and errors when it does not exist', async () => {
    const tools = createCatalogTools(new FakeCatalog([makeRecipe({ id: 'r1' })]));

    const found = await tools.execute('get_recipe', { id: 'r1' }, createPresentedRecipeStore());
    assert.equal(found.isError, false);
    const recipe = parseContent(found).recipe as Record<string, unknown>;
    assert.deepEqual(recipe.ingredients, ['chicken breast', 'herbs']);
    assert.deepEqual(recipe.instructions, ['Season', 'Grill']);
    assert.equal(recipe.id, 'r1');

    const missing = await tools.execute('get_recipe', { id: 'missing' }, createPresentedRecipeStore());
    assert.equal(missing.isError, true);
    assert.match(parseContent(missing).error as string, /not found/i);
  });

  it('presents verified recipes in order and ignores unknown IDs', async () => {
    const catalog = new FakeCatalog([
      makeRecipe({ id: 'r1', name: 'First Recipe' }),
      makeRecipe({ id: 'r2', name: 'Second Recipe' }),
    ]);
    const tools = createCatalogTools(catalog);
    const presented = createPresentedRecipeStore();

    const result = await tools.execute(
      'present_recipes',
      { recipeIds: ['r2', 'missing', 'r1', 'r2'] },
      presented
    );

    assert.equal(result.isError, false);
    const payload = parseContent(result);
    assert.deepEqual(payload.presented, ['Second Recipe', 'First Recipe']);
    assert.deepEqual(payload.ignoredIds, ['missing']);
    assert.equal(presented.recipes.length, 2);
    assert.deepEqual(presented.recipes.map(recipe => recipe.id), ['r2', 'r1']);
  });

  it('rejects present_recipes calls with no valid IDs or too many IDs', async () => {
    const tools = createCatalogTools(new FakeCatalog([makeRecipe({ id: 'r1' })]));
    const presented = createPresentedRecipeStore();

    const unknown = await tools.execute('present_recipes', { recipeIds: ['nope'] }, presented);
    assert.equal(unknown.isError, true);
    assert.equal(presented.recipes.length, 0);

    const tooMany = await tools.execute(
      'present_recipes',
      { recipeIds: ['1', '2', '3', '4', '5', '6', '7'] },
      presented
    );
    assert.equal(tooMany.isError, true);
  });

  it('returns an error result for an unknown tool', async () => {
    const tools = createCatalogTools(new FakeCatalog([]));
    const result = await tools.execute('delete_recipe', { id: 'r1' }, createPresentedRecipeStore());

    assert.equal(result.isError, true);
    assert.match(parseContent(result).error as string, /unknown tool/i);
  });
});
