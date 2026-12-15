import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecipeList from './RecipeList';
import { makeRecipe } from '../test/factory';

describe('RecipeList', () => {
  it('renders the empty state when there are no recipes', () => {
    render(<RecipeList recipes={[]} onViewRecipe={() => {}} />);
    expect(screen.getByText('No recipes found')).toBeInTheDocument();
  });

  it('renders a card per recipe and forwards onViewRecipe', async () => {
    const recipes = [makeRecipe({ id: '1', name: 'Alpha' }), makeRecipe({ id: '2', name: 'Beta' })];
    const onViewRecipe = vi.fn();
    render(<RecipeList recipes={recipes} onViewRecipe={onViewRecipe} />);

    expect(screen.getByRole('heading', { name: 'Alpha' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Beta' })).toBeInTheDocument();

    await userEvent.click(screen.getAllByRole('button', { name: /view recipe/i })[0]);
    expect(onViewRecipe).toHaveBeenCalledWith(recipes[0]);
  });
});
