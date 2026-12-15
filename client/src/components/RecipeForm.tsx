import { useState } from 'react';
import { Recipe } from '../types';
import '../styles/RecipeForm.css';

interface Props {
  recipe?: Recipe | null;
  onSave: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const DEFAULT_FORM_DATA = {
  name: '',
  description: '',
  ingredients: [''],
  instructions: [''],
  servings: 4,
  prepTime: 15,
  cookTime: 30,
  difficulty: 'easy' as const,
  tags: [''],
  nutritionInfo: {
    calories: 0,
    carbs: 0,
    protein: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
  },
  diabetesFriendly: true,
};

export default function RecipeForm({ recipe, onSave, onCancel }: Props) {
  const [formData, setFormData] = useState(
    recipe ? { ...recipe } : DEFAULT_FORM_DATA
  );
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleNutritionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      nutritionInfo: {
        ...prev.nutritionInfo,
        [name]: parseFloat(value),
      },
    }));
  };

  const updateArrayItem = (array: string[], index: number, value: string) => {
    const newArray = [...array];
    newArray[index] = value;
    return newArray;
  };

  const addArrayItem = (arrayName: keyof Pick<typeof formData, 'ingredients' | 'instructions' | 'tags'>) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: [...prev[arrayName], ''],
    }));
  };

  const removeArrayItem = (arrayName: keyof Pick<typeof formData, 'ingredients' | 'instructions' | 'tags'>, index: number) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      onSave({
        name: formData.name,
        description: formData.description,
        ingredients: formData.ingredients.filter(i => i.trim()),
        instructions: formData.instructions.filter(i => i.trim()),
        servings: formData.servings,
        prepTime: formData.prepTime,
        cookTime: formData.cookTime,
        difficulty: formData.difficulty,
        tags: formData.tags.filter(t => t.trim()),
        nutritionInfo: formData.nutritionInfo,
        diabetesFriendly: formData.diabetesFriendly,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recipe-form">
      <div className="form-header">
        <h1>{recipe ? 'Edit Recipe' : 'Create New Recipe'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="form-content">
        {/* Basic Info */}
        <section className="form-section">
          <h2>Basic Information</h2>

          <div className="form-group">
            <label htmlFor="name">Recipe Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="form-input"
              placeholder="Enter recipe name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="form-textarea"
              placeholder="Describe your recipe"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="difficulty">Difficulty Level</label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="form-select"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="servings">Servings</label>
              <input
                id="servings"
                type="number"
                name="servings"
                value={formData.servings}
                onChange={handleChange}
                min="1"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="prepTime">Prep Time (minutes)</label>
              <input
                id="prepTime"
                type="number"
                name="prepTime"
                value={formData.prepTime}
                onChange={handleChange}
                min="0"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="cookTime">Cook Time (minutes)</label>
              <input
                id="cookTime"
                type="number"
                name="cookTime"
                value={formData.cookTime}
                onChange={handleChange}
                min="0"
                className="form-input"
              />
            </div>
          </div>
        </section>

        {/* Ingredients */}
        <section className="form-section">
          <h2>Ingredients</h2>
          {formData.ingredients.map((ingredient, idx) => (
            <div key={idx} className="form-array-item">
              <input
                type="text"
                value={ingredient}
                onChange={e => setFormData(prev => ({ ...prev, ingredients: updateArrayItem(prev.ingredients, idx, e.target.value) }))}
                className="form-input"
                placeholder="Enter ingredient"
              />
              {formData.ingredients.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeArrayItem('ingredients', idx)}
                  className="btn-remove"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addArrayItem('ingredients')}
            className="btn btn-secondary btn-sm"
          >
            + Add Ingredient
          </button>
        </section>

        {/* Instructions */}
        <section className="form-section">
          <h2>Instructions</h2>
          {formData.instructions.map((instruction, idx) => (
            <div key={idx} className="form-array-item">
              <span className="step-number">{idx + 1}.</span>
              <textarea
                value={instruction}
                onChange={e => setFormData(prev => ({ ...prev, instructions: updateArrayItem(prev.instructions, idx, e.target.value) }))}
                className="form-textarea"
                placeholder="Enter instruction step"
                rows={2}
              />
              {formData.instructions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeArrayItem('instructions', idx)}
                  className="btn-remove"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addArrayItem('instructions')}
            className="btn btn-secondary btn-sm"
          >
            + Add Step
          </button>
        </section>

        {/* Nutrition */}
        <section className="form-section">
          <h2>Nutritional Information (per serving)</h2>
          <div className="form-grid">
            {Object.keys(formData.nutritionInfo).map(key => (
              <div key={key} className="form-group">
                <label htmlFor={key}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                  {['carbs', 'protein', 'fat', 'fiber', 'sugar'].includes(key) ? ' (g)' : ' (kcal)'}
                </label>
                <input
                  id={key}
                  type="number"
                  name={key}
                  value={formData.nutritionInfo[key as keyof typeof formData.nutritionInfo]}
                  onChange={handleNutritionChange}
                  min="0"
                  className="form-input"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Tags */}
        <section className="form-section">
          <h2>Tags</h2>
          {formData.tags.map((tag, idx) => (
            <div key={idx} className="form-array-item">
              <input
                type="text"
                value={tag}
                onChange={e => setFormData(prev => ({ ...prev, tags: updateArrayItem(prev.tags, idx, e.target.value) }))}
                className="form-input"
                placeholder="Enter tag"
              />
              {formData.tags.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeArrayItem('tags', idx)}
                  className="btn-remove"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addArrayItem('tags')}
            className="btn btn-secondary btn-sm"
          >
            + Add Tag
          </button>
        </section>

        {/* Diabetes Friendly */}
        <section className="form-section">
          <div className="form-group form-checkbox">
            <input
              id="diabetesFriendly"
              type="checkbox"
              name="diabetesFriendly"
              checked={formData.diabetesFriendly}
              onChange={handleChange}
            />
            <label htmlFor="diabetesFriendly">Diabetes Friendly</label>
          </div>
        </section>

        {/* Actions */}
        <div className="form-actions">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Saving...' : recipe ? 'Update Recipe' : 'Create Recipe'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
