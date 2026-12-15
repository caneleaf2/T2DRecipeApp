import { Recipe } from '../types';
import '../styles/RecipeDetail.css';

interface Props {
  recipe: Recipe;
  onEdit: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export default function RecipeDetail({ recipe, onEdit, onDelete, onBack }: Props) {
  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this recipe?')) {
      onDelete(recipe.id);
    }
  };

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case 'easy': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="recipe-detail">
      <button className="btn-back" onClick={onBack}>← Back to Recipes</button>

      <div className="detail-header">
        <div>
          <h1 className="detail-title">{recipe.name}</h1>
          <p className="detail-description">{recipe.description}</p>
          <span
            className="difficulty-badge-large"
            style={{ backgroundColor: getDifficultyColor(recipe.difficulty) }}
          >
            {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)} Difficulty
          </span>
        </div>
      </div>

      <div className="detail-actions">
        <button className="btn btn-primary" onClick={() => onEdit(recipe)}>
          ✏️ Edit
        </button>
        <button className="btn btn-danger" onClick={handleDelete}>
          🗑️ Delete
        </button>
      </div>

      <div className="detail-grid">
        <section className="detail-section">
          <h2>Quick Info</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Prep Time</span>
              <span className="value">{recipe.prepTime} minutes</span>
            </div>
            <div className="info-item">
              <span className="label">Cook Time</span>
              <span className="value">{recipe.cookTime} minutes</span>
            </div>
            <div className="info-item">
              <span className="label">Total Time</span>
              <span className="value">{recipe.prepTime + recipe.cookTime} minutes</span>
            </div>
            <div className="info-item">
              <span className="label">Servings</span>
              <span className="value">{recipe.servings}</span>
            </div>
          </div>
        </section>

        <section className="detail-section">
          <h2>Nutritional Information (per serving)</h2>
          <div className="nutrition-grid">
            <div className="nutrition-item">
              <span className="label">Calories</span>
              <span className="value">{recipe.nutritionInfo.calories} kcal</span>
            </div>
            <div className="nutrition-item">
              <span className="label">Carbs</span>
              <span className="value">{recipe.nutritionInfo.carbs}g</span>
            </div>
            <div className="nutrition-item">
              <span className="label">Protein</span>
              <span className="value">{recipe.nutritionInfo.protein}g</span>
            </div>
            <div className="nutrition-item">
              <span className="label">Fat</span>
              <span className="value">{recipe.nutritionInfo.fat}g</span>
            </div>
            <div className="nutrition-item">
              <span className="label">Fiber</span>
              <span className="value">{recipe.nutritionInfo.fiber}g</span>
            </div>
            <div className="nutrition-item">
              <span className="label">Sugar</span>
              <span className="value">{recipe.nutritionInfo.sugar}g</span>
            </div>
          </div>
        </section>

        <section className="detail-section full-width">
          <h2>Ingredients</h2>
          <ul className="ingredients-list">
            {recipe.ingredients.map((ingredient, idx) => (
              <li key={idx} className="ingredient-item">
                <span className="ingredient-bullet">▪</span>
                {ingredient}
              </li>
            ))}
          </ul>
        </section>

        <section className="detail-section full-width">
          <h2>Instructions</h2>
          <ol className="instructions-list">
            {recipe.instructions.map((instruction, idx) => (
              <li key={idx} className="instruction-item">
                <span className="instruction-number">{idx + 1}</span>
                {instruction}
              </li>
            ))}
          </ol>
        </section>

        <section className="detail-section full-width">
          <h2>Tags</h2>
          <div className="tags-container">
            {recipe.tags.map(tag => (
              <span key={tag} className="tag-large">{tag}</span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
