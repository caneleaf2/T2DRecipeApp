import { Recipe } from '../types';
import RecipeCard from './RecipeCard';
import '../styles/RecipeList.css';

interface Props {
  recipes: Recipe[];
  onViewRecipe: (recipe: Recipe) => void;
}

export default function RecipeList({ recipes, onViewRecipe }: Props) {
  if (recipes.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📋</div>
        <h2>No recipes found</h2>
        <p>Try adjusting your search or add a new recipe to get started.</p>
      </div>
    );
  }

  return (
    <div className="recipe-list">
      {recipes.map(recipe => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          onView={onViewRecipe}
        />
      ))}
    </div>
  );
}
