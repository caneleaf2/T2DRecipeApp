import { useState, useEffect, useCallback } from 'react';
import { Recipe } from './types';
import {
  fetchRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
} from './api';
import RecipeList from './components/RecipeList';
import RecipeForm from './components/RecipeForm';
import RecipeDetail from './components/RecipeDetail';
import SearchBar from './components/SearchBar';
import AssistantDrawer from './components/AssistantDrawer';
import './App.css';

type View = 'list' | 'form' | 'detail' | 'edit';

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchRecipes();
      setRecipes(data);
      setFilteredRecipes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recipes');
      console.error('Error loading recipes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (keyword?: string, tags?: string[]) => {
    try {
      setError(null);
      if (!keyword && !tags?.length) {
        setFilteredRecipes(recipes);
      } else {
        const results = await searchRecipes(keyword, tags);
        setFilteredRecipes(results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      console.error('Error searching recipes:', err);
    }
  };

  const handleAddRecipe = () => {
    setEditingRecipe(null);
    setCurrentView('form');
  };

  const handleViewRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setCurrentView('detail');
  };

  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setCurrentView('form');
  };

  const handleSaveRecipe = async (recipeData: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      if (editingRecipe) {
        const updated = await updateRecipe(editingRecipe.id, recipeData);
        setRecipes(recipes.map(r => r.id === updated.id ? updated : r));
        setFilteredRecipes(filteredRecipes.map(r => r.id === updated.id ? updated : r));
      } else {
        const created = await createRecipe(recipeData);
        setRecipes([...recipes, created]);
        setFilteredRecipes([...filteredRecipes, created]);
      }
      setCurrentView('list');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save recipe');
      console.error('Error saving recipe:', err);
    }
  };

  const handleDeleteRecipe = async (id: string) => {
    try {
      setError(null);
      await deleteRecipe(id);
      setRecipes(recipes.filter(r => r.id !== id));
      setFilteredRecipes(filteredRecipes.filter(r => r.id !== id));
      setCurrentView('list');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete recipe');
      console.error('Error deleting recipe:', err);
    }
  };

  const handleBackToList = () => {
    setCurrentView('list');
  };

  const handleCloseAssistant = useCallback(() => {
    setAssistantOpen(false);
  }, []);

  const handleOpenAssistantRecipe = useCallback(async (recipeId: string) => {
    try {
      const recipe = await getRecipeById(recipeId);
      setSelectedRecipe(recipe);
      setCurrentView('detail');
      setAssistantOpen(false);
    } catch (err) {
      console.error('Error opening recipe from assistant:', err);
      throw new Error('This recipe could not be opened. It may have been removed.');
    }
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-container app-header-content">
          <div>
            <h1 className="app-title">🥗 Diabetes Recipe Collection</h1>
            <p className="app-subtitle">Healthy, delicious recipes for diabetes-friendly living</p>
          </div>
          <button
            type="button"
            className="btn assistant-open-btn"
            onClick={() => setAssistantOpen(true)}
            aria-haspopup="dialog"
          >
            Ask AI
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="app-container">
          {error && (
            <div className="error-banner">
              <strong>Error:</strong> {error}
              <button onClick={() => setError(null)} className="close-btn">×</button>
            </div>
          )}

          {currentView === 'list' && (
            <>
              <div className="controls">
                <div className="controls-left">
                  <SearchBar onSearch={handleSearch} />
                </div>
                <div className="controls-right">
                  <button onClick={handleAddRecipe} className="btn btn-primary">
                    + Add Recipe
                  </button>
                  <span className="recipe-count">
                    {filteredRecipes.length} recipe{filteredRecipes.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="loading">Loading recipes...</div>
              ) : (
                <RecipeList
                  recipes={filteredRecipes}
                  onViewRecipe={handleViewRecipe}
                />
              )}
            </>
          )}

          {currentView === 'form' && (
            <RecipeForm
              recipe={editingRecipe}
              onSave={handleSaveRecipe}
              onCancel={handleBackToList}
            />
          )}

          {currentView === 'detail' && selectedRecipe && (
            <RecipeDetail
              recipe={selectedRecipe}
              onEdit={handleEditRecipe}
              onDelete={handleDeleteRecipe}
              onBack={handleBackToList}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 Diabetes Recipe Collection. Healthy eating made simple.</p>
      </footer>

      <AssistantDrawer
        isOpen={assistantOpen}
        onClose={handleCloseAssistant}
        onViewRecipe={handleOpenAssistantRecipe}
      />
    </div>
  );
}
