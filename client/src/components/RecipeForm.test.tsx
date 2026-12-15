import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecipeForm from './RecipeForm';
import { makeRecipe } from '../test/factory';

describe('RecipeForm', () => {
  it('renders with default data when no recipe is provided', () => {
    render(<RecipeForm recipe={null} onSave={() => {}} onCancel={() => {}} />);
    expect(screen.getByLabelText(/recipe name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByText('Create New Recipe')).toBeInTheDocument();
  });

  it('adds and removes an ingredient', async () => {
    render(<RecipeForm recipe={null} onSave={() => {}} onCancel={() => {}} />);

    await userEvent.click(screen.getByRole('button', { name: /add ingredient/i }));
    expect(screen.getAllByPlaceholderText(/enter ingredient/i)).toHaveLength(2);

    await userEvent.click(screen.getAllByRole('button', { name: '✕' })[0]);
    expect(screen.getAllByPlaceholderText(/enter ingredient/i)).toHaveLength(1);
  });

  it('submits filtered (non-blank) field values', async () => {
    const onSave = vi.fn();
    render(<RecipeForm recipe={null} onSave={onSave} onCancel={() => {}} />);

    await userEvent.type(screen.getByLabelText(/recipe name/i), 'Soup');
    await userEvent.type(screen.getByLabelText(/description/i), 'Warm soup');
    await userEvent.type(screen.getAllByPlaceholderText(/enter ingredient/i)[0], 'water');
    await userEvent.type(screen.getAllByPlaceholderText(/enter instruction/i)[0], 'Boil');
    await userEvent.type(screen.getAllByPlaceholderText(/enter tag/i)[0], 'soup');

    await userEvent.click(screen.getByRole('button', { name: /create recipe/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    const submitted = onSave.mock.calls[0][0];
    expect(submitted.name).toBe('Soup');
    expect(submitted.description).toBe('Warm soup');
    expect(submitted.ingredients).toEqual(['water']);
    expect(submitted.instructions).toEqual(['Boil']);
    expect(submitted.tags).toEqual(['soup']);
  });

  it('pre-fills fields when editing an existing recipe', () => {
    const recipe = makeRecipe({ name: 'Existing', ingredients: ['a', 'b'] });
    render(<RecipeForm recipe={recipe} onSave={() => {}} onCancel={() => {}} />);

    expect(screen.getByLabelText(/recipe name/i)).toHaveValue('Existing');
    expect(screen.getAllByPlaceholderText(/enter ingredient/i)).toHaveLength(2);
  });

  it('calls onCancel when cancel is clicked', async () => {
    const onCancel = vi.fn();
    render(<RecipeForm recipe={null} onSave={() => {}} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalled();
  });
});
