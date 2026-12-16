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

  it('opens the Ask AI drawer from the header', async () => {
    stubFetch([]);
    render(<App />);

    await waitFor(() => expect(screen.getByText('No recipes found')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: /ask ai/i }));

    expect(screen.getByRole('dialog', { name: 'Ask AI' })).toBeInTheDocument();
  });

  it('opens a recipe from an assistant card in the detail view', async () => {
    const recipe = makeRecipe({
      id: 'recipe-1',
      name: 'Grilled Chicken',
      description: 'A simple chicken dish',
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: unknown) => {
        const url = String(input);
        if (url.endsWith('/assistant/chat')) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                reply: 'Try it.',
                recipes: [
                  {
                    id: recipe.id,
                    name: recipe.name,
                    description: recipe.description,
                    tags: recipe.tags,
                    difficulty: recipe.difficulty,
                    nutritionInfo: recipe.nutritionInfo,
                  },
                ],
                activity: { tools: [], inputTokens: 1, outputTokens: 1 },
                model: 'test-model',
              },
            }),
          };
        }
        if (url.endsWith(`/recipes/${recipe.id}`)) {
          return { ok: true, json: async () => ({ success: true, data: recipe }) };
        }
        if (url.endsWith('/recipes')) {
          return { ok: true, json: async () => ({ success: true, data: [recipe] }) };
        }
        throw new Error(`Unexpected fetch: ${url}`);
      })
    );

    render(<App />);
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Grilled Chicken' })).toBeInTheDocument()
    );

    await userEvent.click(screen.getByRole('button', { name: /ask ai/i }));
    await userEvent.type(screen.getByLabelText('Ask about recipes'), 'Chicken ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText('Try it.');

    await userEvent.click(screen.getByRole('button', { name: /Grilled Chicken/i }));

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Grilled Chicken', level: 1 })
      ).toBeInTheDocument()
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
