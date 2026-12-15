import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with the keyword as the user types', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByPlaceholderText(/search recipes/i), 'chicken');
    expect(onSearch).toHaveBeenLastCalledWith('chicken', undefined);
  });

  it('toggles tags and calls onSearch with the selected tags', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.click(screen.getByRole('button', { name: /filters/i }));
    await userEvent.click(screen.getByRole('button', { name: 'low-carb' }));
    expect(onSearch).toHaveBeenLastCalledWith(undefined, ['low-carb']);
  });

  it('clears all filters via the Clear All button', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByPlaceholderText(/search recipes/i), 'salmon');
    await userEvent.click(screen.getByRole('button', { name: /filters/i }));
    await userEvent.click(screen.getByRole('button', { name: /clear all filters/i }));
    expect(onSearch).toHaveBeenLastCalledWith();
  });
});
