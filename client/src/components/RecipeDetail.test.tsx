import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecipeDetail from './RecipeDetail';
import { makeRecipe } from '../test/factory';

const recipe = makeRecipe({
  name: 'Baked Salmon',
  ingredients: ['salmon', 'lemon'],
  instructions: ['Bake', 'Serve'],
  tags: ['fish'],
  nutritionInfo: { calories: 350, carbs: 1, protein: 42, fat: 19, fiber: 0, sugar: 0 },
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('RecipeDetail', () => {
  it('renders the full recipe information', () => {
    render(<RecipeDetail recipe={recipe} onEdit={() => {}} onDelete={() => {}} onBack={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Baked Salmon' })).toBeInTheDocument();
    expect(screen.getByText('salmon')).toBeInTheDocument();
    expect(screen.getByText('lemon')).toBeInTheDocument();
    expect(screen.getByText('Bake')).toBeInTheDocument();
    expect(screen.getByText('Serve')).toBeInTheDocument();
    expect(screen.getByText('350 kcal')).toBeInTheDocument();
    expect(screen.getByText('fish')).toBeInTheDocument();
  });

  it('fires edit and back callbacks', async () => {
    const onEdit = vi.fn();
    const onBack = vi.fn();
    render(<RecipeDetail recipe={recipe} onEdit={onEdit} onDelete={() => {}} onBack={onBack} />);

    await userEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(recipe);

    await userEvent.click(screen.getByRole('button', { name: /back to recipes/i }));
    expect(onBack).toHaveBeenCalled();
  });

  it('deletes after confirming', async () => {
    const onDelete = vi.fn();
    vi.stubGlobal('confirm', vi.fn(() => true));
    render(<RecipeDetail recipe={recipe} onEdit={() => {}} onDelete={onDelete} onBack={() => {}} />);

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith(recipe.id);
  });
});
