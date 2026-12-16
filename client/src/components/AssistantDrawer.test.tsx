import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AssistantDrawer from './AssistantDrawer';
import type { AssistantReply } from '../types';

afterEach(() => {
  vi.unstubAllGlobals();
});

function makeReply(overrides: Partial<AssistantReply> = {}): AssistantReply {
  return {
    reply: 'Try the Grilled Chicken. It has 5g carbs per serving.',
    recipes: [
      {
        id: 'recipe-1',
        name: 'Grilled Chicken',
        description: 'A simple chicken dish',
        tags: ['chicken', 'low-carb'],
        difficulty: 'easy',
        nutritionInfo: { calories: 285, carbs: 5, protein: 40, fat: 12, fiber: 1, sugar: 1 },
      },
    ],
    activity: {
      tools: [{ name: 'search_recipes', calls: 1 }],
      inputTokens: 120,
      outputTokens: 30,
    },
    model: 'deepseek-flash',
    ...overrides,
  };
}

function successResponse(reply: Partial<AssistantReply> = {}) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ success: true, data: makeReply(reply) }),
  };
}

function errorResponse(error: string) {
  return {
    ok: false,
    status: 503,
    json: async () => ({ success: false, error }),
  };
}

function renderDrawer() {
  const onClose = vi.fn();
  const onViewRecipe = vi.fn().mockResolvedValue(undefined);
  const view = render(
    <AssistantDrawer isOpen onClose={onClose} onViewRecipe={onViewRecipe} />
  );
  return { ...view, onClose, onViewRecipe };
}

describe('AssistantDrawer', () => {
  it('opens with suggestions and sends a suggested prompt', async () => {
    const fetchMock = vi.fn(async () => successResponse());
    vi.stubGlobal('fetch', fetchMock);
    renderDrawer();

    expect(screen.getByRole('dialog', { name: 'Ask AI' })).toBeInTheDocument();
    expect(screen.getByText('What would you like to cook?')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'What can I make with chicken?' })
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/Try the Grilled Chicken/)).toBeInTheDocument();
  });

  it('shows a loading state, disables sending, and renders answer details', async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    const fetchMock = vi.fn(
      () =>
        new Promise(resolve => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);
    renderDrawer();

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'What can I make with chicken?');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(input).toBeDisabled();
    expect(screen.getByText(/Checking your recipes/i)).toBeInTheDocument();

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/assistant/chat');
    expect(JSON.parse(init.body as string)).toEqual({
      messages: [{ role: 'user', content: 'What can I make with chicken?' }],
    });

    resolveFetch(successResponse());

    expect(await screen.findByText(/Try the Grilled Chicken/)).toBeInTheDocument();
    expect(input).not.toBeDisabled();
    expect(
      screen.getByRole('button', { name: /Grilled Chicken/i })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('How the AI answered'));

    expect(screen.getByText('search_recipes × 1')).toBeInTheDocument();
    expect(screen.getByText('deepseek-flash')).toBeInTheDocument();
    expect(screen.getByText(/120 input/)).toBeInTheDocument();
    expect(screen.getByText(/30 output/)).toBeInTheDocument();
  });

  it('opens a verified recipe card through the callback', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => successResponse()));
    const { onViewRecipe } = renderDrawer();

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'Chicken ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText(/Try the Grilled Chicken/);

    await userEvent.click(screen.getByRole('button', { name: /Grilled Chicken/i }));

    await waitFor(() => expect(onViewRecipe).toHaveBeenCalledWith('recipe-1'));
  });

  it('shows an action error when a recipe cannot be opened', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => successResponse()));
    const onViewRecipe = vi.fn().mockRejectedValue(
      new Error('This recipe could not be opened. It may have been removed.')
    );
    render(
      <AssistantDrawer isOpen onClose={vi.fn()} onViewRecipe={onViewRecipe} />
    );

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'Chicken ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText(/Try the Grilled Chicken/);

    await userEvent.click(screen.getByRole('button', { name: /Grilled Chicken/i }));

    expect(
      await screen.findByText('This recipe could not be opened. It may have been removed.')
    ).toBeInTheDocument();
  });

  it('retries a failed request with the same history', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(errorResponse('The AI service is temporarily unavailable.'))
      .mockResolvedValueOnce(successResponse());
    vi.stubGlobal('fetch', fetchMock);
    renderDrawer();

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'Find dinner');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The AI service is temporarily unavailable.'
    );
    expect(screen.getAllByText('Find dinner')).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText(/Try the Grilled Chicken/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getAllByText('Find dinner')).toHaveLength(1);

    const firstBody = (fetchMock.mock.calls[0][1] as RequestInit).body;
    const secondBody = (fetchMock.mock.calls[1][1] as RequestInit).body;
    expect(secondBody).toBe(firstBody);
  });

  it('clears the conversation and returns to the empty state', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => successResponse()));
    renderDrawer();

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'Chicken ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText(/Try the Grilled Chicken/);

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(screen.queryByText(/Try the Grilled Chicken/)).not.toBeInTheDocument();
    expect(screen.getByText('What would you like to cook?')).toBeInTheDocument();
  });

  it('sends at most the latest 10 messages and keeps a user turn first', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(init?.body as string) as {
        messages: Array<{ role: string; content: string }>;
      };
      const last = body.messages[body.messages.length - 1];
      return successResponse({ reply: `Reply to ${last.content}`, recipes: [] });
    });
    vi.stubGlobal('fetch', fetchMock);
    renderDrawer();

    for (let index = 1; index <= 6; index += 1) {
      const input = screen.getByLabelText('Ask about recipes');
      await userEvent.type(input, `Question ${index}`);
      await userEvent.click(screen.getByRole('button', { name: 'Send' }));
      await screen.findByText(`Reply to Question ${index}`);
    }

    expect(fetchMock).toHaveBeenCalledTimes(6);

    const sixthBody = JSON.parse(
      (fetchMock.mock.calls[5][1] as RequestInit).body as string
    ) as { messages: Array<{ role: string; content: string }> };

    expect(sixthBody.messages.length).toBeLessThanOrEqual(10);
    expect(sixthBody.messages[0]).toEqual({ role: 'user', content: 'Question 2' });
    expect(sixthBody.messages[sixthBody.messages.length - 1]).toEqual({
      role: 'user',
      content: 'Question 6',
    });
    expect(sixthBody.messages.some(message => message.content === 'Question 1')).toBe(false);
  });

  it('keeps conversation state when the drawer closes and reopens', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => successResponse()));
    const onClose = vi.fn();
    const onViewRecipe = vi.fn().mockResolvedValue(undefined);
    const { rerender } = render(
      <AssistantDrawer isOpen onClose={onClose} onViewRecipe={onViewRecipe} />
    );

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'Chicken ideas');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText(/Try the Grilled Chicken/);

    rerender(
      <AssistantDrawer isOpen={false} onClose={onClose} onViewRecipe={onViewRecipe} />
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <AssistantDrawer isOpen onClose={onClose} onViewRecipe={onViewRecipe} />
    );
    expect(screen.getByText(/Try the Grilled Chicken/)).toBeInTheDocument();
  });

  it('does not send while an IME is composing, but sends on a normal Enter', async () => {
    const fetchMock = vi.fn(async () => successResponse());
    vi.stubGlobal('fetch', fetchMock);
    renderDrawer();

    const input = screen.getByLabelText('Ask about recipes');
    await userEvent.type(input, 'Chicken');

    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', isComposing: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(input).toHaveValue('Chicken');

    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
    expect(await screen.findByText(/Try the Grilled Chicken/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps Tab focus inside the drawer', async () => {
    vi.stubGlobal('fetch', vi.fn());
    renderDrawer();

    const closeButton = screen.getByRole('button', { name: 'Close assistant' });
    const input = screen.getByLabelText('Ask about recipes');
    closeButton.focus();

    await userEvent.tab({ shift: true });

    expect(input).toHaveFocus();
  });
});
