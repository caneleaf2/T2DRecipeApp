import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { makeRecipe } from './test/factory';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch(data: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ success: true, data, message: 'ok' }),
    }))
  );
}

describe('App', () => {
  it('loads and displays recipes', async () => {
    stubFetch([makeRecipe({ name: 'Grilled Chicken' })]);
    render(<App />);

    expect(screen.getByText(/loading recipes/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Grilled Chicken' })).toBeInTheDocument());
    expect(screen.getByText('1 recipe')).toBeInTheDocument();
  });

  it('shows the add form when Add Recipe is clicked', async () => {
    stubFetch([]);
    render(<App />);

    await waitFor(() => expect(screen.getByText('No recipes found')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: /add recipe/i }));
    expect(screen.getByText('Create New Recipe')).toBeInTheDocument();
  });
});
