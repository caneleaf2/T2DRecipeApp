import { Recipe } from '../types';
import '../styles/RecipeCard.css';

interface Props {
  recipe: Recipe;
  onView: (recipe: Recipe) => void;
}

export default function RecipeCard({ recipe, onView }: Props) {
  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case 'easy': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="recipe-card">
      <div className="recipe-card-header">
        <h3 className="recipe-name">{recipe.name}</h3>
        <span
          className="difficulty-badge"
          style={{ backgroundColor: getDifficultyColor(recipe.difficulty) }}
        >
          {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
        </span>
      </div>

      <p className="recipe-description">{recipe.description}</p>

      <div className="recipe-meta">
        <div className="meta-item">
          <span className="meta-label">⏱️ Prep</span>
          <span className="meta-value">{recipe.prepTime}m</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">🔥 Cook</span>
          <span className="meta-value">{recipe.cookTime}m</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">👥 Servings</span>
          <span className="meta-value">{recipe.servings}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">🔥 Calories</span>
          <span className="meta-value">{recipe.nutritionInfo.calories}</span>
        </div>
      </div>

      <div className="recipe-tags">
        {recipe.tags.map(tag => (
          <span key={tag} className="tag">{tag}</span>
        ))}
      </div>

      <button className="btn btn-secondary recipe-view-btn" onClick={() => onView(recipe)}>
        View Recipe →
      </button>
    </div>
  );
}
