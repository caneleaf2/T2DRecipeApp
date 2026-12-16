import { Recipe, ApiResponse, AssistantMessage, AssistantReply } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export async function fetchRecipes(): Promise<Recipe[]> {
  const response = await fetch(`${API_URL}/recipes`);
  if (!response.ok) throw new Error('Failed to fetch recipes');
  const data: ApiResponse<Recipe[]> = await response.json();
  return data.data || [];
}

export async function getRecipeById(id: string): Promise<Recipe> {
  const response = await fetch(`${API_URL}/recipes/${id}`);
  if (!response.ok) throw new Error('Failed to fetch recipe');
  const data: ApiResponse<Recipe> = await response.json();
  if (!data.data) throw new Error('Recipe not found');
  return data.data;
}

export async function createRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<Recipe> {
  const response = await fetch(`${API_URL}/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recipe),
  });
  if (!response.ok) throw new Error('Failed to create recipe');
  const data: ApiResponse<Recipe> = await response.json();
  if (!data.data) throw new Error('Invalid response');
  return data.data;
}

export async function updateRecipe(id: string, updates: Partial<Omit<Recipe, 'id' | 'createdAt'>>): Promise<Recipe> {
  const response = await fetch(`${API_URL}/recipes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update recipe');
  const data: ApiResponse<Recipe> = await response.json();
  if (!data.data) throw new Error('Invalid response');
  return data.data;
}

export async function deleteRecipe(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/recipes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete recipe');
}

export async function searchRecipes(keyword?: string, tags?: string[]): Promise<Recipe[]> {
  const params = new URLSearchParams();
  if (keyword) params.append('keyword', keyword);
  if (tags?.length) params.append('tags', tags.join(','));

  const response = await fetch(`${API_URL}/recipes/search?${params}`);
  if (!response.ok) throw new Error('Failed to search recipes');
  const data: ApiResponse<Recipe[]> = await response.json();
  return data.data || [];
}

export async function askAssistant(messages: AssistantMessage[]): Promise<AssistantReply> {
  const response = await fetch(`${API_URL}/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });

  let data: ApiResponse<AssistantReply> | null = null;
  try {
    data = await response.json();
  } catch {
    // Fall through to a generic error when the server did not return JSON.
  }

  if (!response.ok) {
    throw new Error(data?.error || 'Failed to get a response from the AI service');
  }

  if (!data?.data) {
    throw new Error('The AI service returned an invalid response');
  }

  return data.data;
}
