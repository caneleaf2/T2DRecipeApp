import { randomUUID } from 'crypto';
import { writeFileSync } from 'fs';
import { DIABETES_RECIPES } from './dist/seedRecipes.js';

const recipes = DIABETES_RECIPES.map(r => ({
  ...r,
  id: randomUUID(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

writeFileSync(new URL('./data/recipes.json', import.meta.url), JSON.stringify(recipes, null, 2));
console.log('Wrote ' + recipes.length + ' recipes with array ingredients/instructions/tags');
