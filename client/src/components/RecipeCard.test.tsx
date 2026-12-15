import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecipeCard from './RecipeCard';
import { makeRecipe } from '../test/factory';

describe('RecipeCard', () => {
  it('renders name, difficulty, meta info and tags', () => {
    render(<RecipeCard recipe={makeRecipe({ name: 'Grilled Chicken', difficulty: 'medium' })} onView={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Grilled Chicken' })).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('5m')).toBeInTheDocument();
    expect(screen.getByText('10m')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('test')).toBeInTheDocument();
    expect(screen.getByText('low-carb')).toBeInTheDocument();
  });

  it('calls onView with the recipe when View Recipe is clicked', async () => {
    const recipe = makeRecipe();
    const onView = vi.fn();
    render(<RecipeCard recipe={recipe} onView={onView} />);

    await userEvent.click(screen.getByRole('button', { name: /view recipe/i }));
    expect(onView).toHaveBeenCalledWith(recipe);
  });
});
