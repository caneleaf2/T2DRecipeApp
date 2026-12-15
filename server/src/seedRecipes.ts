import { Recipe } from './types.js';

export const DIABETES_RECIPES: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Grilled Chicken Breast with Herb Marinade',
    description: 'Tender grilled chicken breast marinated in fresh herbs, lemon, and olive oil. A protein-rich, low-carb diabetes-friendly meal.',
    ingredients: [
      '4 boneless, skinless chicken breasts (6 oz each)',
      '3 tablespoons olive oil',
      '2 tablespoons fresh lemon juice',
      '2 cloves garlic, minced',
      '1 tablespoon fresh rosemary',
      '1 tablespoon fresh thyme',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Mix olive oil, lemon juice, garlic, rosemary, thyme, salt, and pepper in a bowl.',
      'Place chicken breasts in a large zip-lock bag and pour the marinade over them.',
      'Refrigerate for at least 2 hours.',
      'Preheat grill to medium-high heat.',
      'Grill chicken for 6-7 minutes per side until internal temperature reaches 165°F.',
      'Let rest for 5 minutes before serving.'
    ],
    servings: 4,
    prepTime: 15,
    cookTime: 15,
    difficulty: 'easy',
    tags: ['protein', 'low-carb', 'grilled', 'chicken', 'quick'],
    nutritionInfo: {
      calories: 285,
      carbs: 1,
      protein: 54,
      fat: 7,
      fiber: 0,
      sugar: 0
    },
    diabetesFriendly: true
  },
  {
    name: 'Spinach and Feta Omelette',
    description: 'Fluffy omelette filled with fresh spinach and creamy feta cheese. Perfect for breakfast or any meal.',
    ingredients: [
      '3 large eggs',
      '2 cups fresh spinach',
      '1/4 cup crumbled feta cheese',
      '1 tablespoon butter',
      '1/4 teaspoon salt',
      '1/8 teaspoon black pepper',
      '1 tablespoon water'
    ],
    instructions: [
      'Whisk together eggs, water, salt, and pepper.',
      'Heat butter in a non-stick skillet over medium-high heat.',
      'Add spinach and cook until wilted, about 1 minute.',
      'Pour egg mixture over spinach.',
      'Cook until bottom is set, about 2-3 minutes.',
      'Sprinkle feta cheese on half of the omelette.',
      'Fold in half and slide onto a plate. Serve immediately.'
    ],
    servings: 1,
    prepTime: 5,
    cookTime: 10,
    difficulty: 'easy',
    tags: ['eggs', 'vegetable', 'breakfast', 'low-carb'],
    nutritionInfo: {
      calories: 285,
      carbs: 3,
      protein: 20,
      fat: 22,
      fiber: 1,
      sugar: 0
    },
    diabetesFriendly: true
  },
  {
    name: 'Cauliflower Rice Stir-Fry',
    description: 'Colorful and nutritious vegetable stir-fry with cauliflower rice as a low-carb rice alternative.',
    ingredients: [
      '1 head cauliflower, riced',
      '1 cup mixed vegetables (carrots, bell peppers, broccoli)',
      '8 oz shrimp or chicken, diced',
      '2 tablespoons soy sauce',
      '1 tablespoon sesame oil',
      '2 cloves garlic, minced',
      '1 teaspoon ginger, minced',
      '1 teaspoon sesame seeds'
    ],
    instructions: [
      'Heat sesame oil in a large wok or skillet over medium-high heat.',
      'Add garlic and ginger, stir-fry for 30 seconds.',
      'Add protein and cook until done.',
      'Add mixed vegetables and stir-fry for 3-4 minutes.',
      'Add cauliflower rice and soy sauce.',
      'Stir-fry until cauliflower rice is tender, about 5 minutes.',
      'Top with sesame seeds and serve immediately.'
    ],
    servings: 4,
    prepTime: 15,
    cookTime: 15,
    difficulty: 'easy',
    tags: ['stir-fry', 'low-carb', 'vegetable', 'asian', 'protein'],
    nutritionInfo: {
      calories: 220,
      carbs: 10,
      protein: 28,
      fat: 7,
      fiber: 3,
      sugar: 2
    },
    diabetesFriendly: true
  },
  {
    name: 'Baked Salmon with Lemon and Dill',
    description: 'Heart-healthy salmon rich in omega-3 fatty acids, baked with fresh dill and lemon for a delicate flavor.',
    ingredients: [
      '4 salmon fillets (6 oz each)',
      '3 tablespoons olive oil',
      '3 tablespoons fresh lemon juice',
      '2 tablespoons fresh dill',
      '2 cloves garlic, minced',
      'Salt and pepper to taste',
      'Lemon slices for garnish'
    ],
    instructions: [
      'Preheat oven to 400°F.',
      'Place salmon fillets on a baking sheet lined with parchment paper.',
      'Mix olive oil, lemon juice, dill, garlic, salt, and pepper.',
      'Pour mixture over salmon.',
      'Top with lemon slices.',
      'Bake for 12-15 minutes until salmon flakes easily.',
      'Serve immediately.'
    ],
    servings: 4,
    prepTime: 10,
    cookTime: 15,
    difficulty: 'easy',
    tags: ['fish', 'omega-3', 'baked', 'low-carb', 'heart-healthy'],
    nutritionInfo: {
      calories: 350,
      carbs: 1,
      protein: 42,
      fat: 19,
      fiber: 0,
      sugar: 0
    },
    diabetesFriendly: true
  },
  {
    name: 'Zucchini Noodles with Marinara and Turkey',
    description: 'Light and healthy pasta alternative using zucchini noodles with lean turkey and tomato-based marinara sauce.',
    ingredients: [
      '2 medium zucchini, spiralized',
      '1 lb ground turkey (93/7)',
      '1 can (28 oz) crushed tomatoes',
      '1 onion, diced',
      '3 cloves garlic, minced',
      '2 tablespoons olive oil',
      '1 teaspoon dried basil',
      '1 teaspoon dried oregano',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Heat olive oil in a large skillet over medium heat.',
      'Add onion and garlic, sauté until softened.',
      'Add ground turkey and cook until browned, breaking it apart as it cooks.',
      'Add crushed tomatoes, basil, oregano, salt, and pepper.',
      'Simmer for 15-20 minutes.',
      'In a separate skillet, lightly sauté zucchini noodles for 2-3 minutes.',
      'Serve sauce over zucchini noodles.'
    ],
    servings: 4,
    prepTime: 15,
    cookTime: 25,
    difficulty: 'easy',
    tags: ['pasta-alternative', 'low-carb', 'italian', 'turkey', 'vegetable'],
    nutritionInfo: {
      calories: 310,
      carbs: 10,
      protein: 38,
      fat: 12,
      fiber: 2,
      sugar: 5
    },
    diabetesFriendly: true
  },
  {
    name: 'Kale and Walnut Salad',
    description: 'Nutrient-dense salad with massage kale, crunchy walnuts, and a light vinaigrette. Full of fiber and healthy fats.',
    ingredients: [
      '8 cups fresh kale, chopped',
      '1/2 cup walnuts, chopped',
      '1/4 cup pumpkin seeds',
      '1/2 cup shredded beets',
      '1/4 red onion, thinly sliced',
      '3 tablespoons extra virgin olive oil',
      '1 tablespoon balsamic vinegar',
      '1 teaspoon Dijon mustard',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Place chopped kale in a large bowl.',
      'Drizzle with 1 tablespoon olive oil and massage for 1-2 minutes to soften.',
      'In a small bowl, whisk together remaining olive oil, balsamic vinegar, Dijon mustard, salt, and pepper.',
      'Add walnuts, pumpkin seeds, beets, and red onion to kale.',
      'Pour dressing over salad and toss well.',
      'Let sit for 5 minutes before serving.'
    ],
    servings: 4,
    prepTime: 15,
    cookTime: 0,
    difficulty: 'easy',
    tags: ['salad', 'vegetable', 'low-carb', 'nuts', 'healthy-fat'],
    nutritionInfo: {
      calories: 285,
      carbs: 15,
      protein: 8,
      fat: 23,
      fiber: 3,
      sugar: 3
    },
    diabetesFriendly: true
  },
  {
    name: 'Broiled Tilapia with Asparagus',
    description: 'Mild white fish broiled with fresh asparagus spears. A simple, elegant, and diabetes-friendly meal.',
    ingredients: [
      '4 tilapia fillets (5 oz each)',
      '1 lb fresh asparagus spears',
      '2 tablespoons olive oil',
      '2 tablespoons lemon juice',
      '1 teaspoon garlic powder',
      'Salt and pepper to taste',
      '1 tablespoon fresh parsley'
    ],
    instructions: [
      'Preheat broiler to high.',
      'Toss asparagus with 1 tablespoon olive oil, salt, and pepper.',
      'Place on a broiler pan.',
      'Broil asparagus for 3-4 minutes until tender-crisp.',
      'Place tilapia fillets on the pan.',
      'Brush with remaining olive oil and lemon juice.',
      'Sprinkle with garlic powder, salt, and pepper.',
      'Broil for 5-7 minutes until fish is opaque.',
      'Garnish with fresh parsley and serve.'
    ],
    servings: 4,
    prepTime: 10,
    cookTime: 12,
    difficulty: 'easy',
    tags: ['fish', 'vegetables', 'broiled', 'low-carb', 'light'],
    nutritionInfo: {
      calories: 220,
      carbs: 4,
      protein: 38,
      fat: 7,
      fiber: 2,
      sugar: 1
    },
    diabetesFriendly: true
  },
  {
    name: 'Bell Pepper and Broccoli Skillet',
    description: 'Colorful, nutrient-packed vegetable skillet with lean beef. Quick, easy, and very low in carbs.',
    ingredients: [
      '1 lb ground beef (90/10)',
      '2 large bell peppers (red and yellow), diced',
      '3 cups fresh broccoli florets',
      '1 onion, diced',
      '3 cloves garlic, minced',
      '2 tablespoons olive oil',
      '1 teaspoon Italian seasoning',
      'Salt and pepper to taste',
      '1/2 cup low-sodium beef broth'
    ],
    instructions: [
      'Heat olive oil in a large skillet over medium-high heat.',
      'Add ground beef and cook until browned, breaking it apart.',
      'Remove beef and set aside.',
      'Add onion and garlic, sauté for 2 minutes.',
      'Add bell peppers and broccoli, stir-fry for 5 minutes.',
      'Return beef to skillet.',
      'Add beef broth, Italian seasoning, salt, and pepper.',
      'Simmer for 5 minutes until vegetables are tender-crisp.',
      'Serve immediately.'
    ],
    servings: 4,
    prepTime: 15,
    cookTime: 20,
    difficulty: 'easy',
    tags: ['ground-beef', 'vegetables', 'skillet', 'low-carb', 'quick'],
    nutritionInfo: {
      calories: 310,
      carbs: 11,
      protein: 36,
      fat: 12,
      fiber: 3,
      sugar: 4
    },
    diabetesFriendly: true
  },
  {
    name: 'Cucumber and Tomato Salad with Feta',
    description: 'Refreshing, hydrating salad with crisp cucumbers, fresh tomatoes, and tangy feta cheese.',
    ingredients: [
      '3 large cucumbers, diced',
      '4 medium tomatoes, diced',
      '1/2 red onion, finely diced',
      '1 cup crumbled feta cheese',
      '1/4 cup fresh mint, chopped',
      '1/4 cup extra virgin olive oil',
      '2 tablespoons red wine vinegar',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Combine cucumbers, tomatoes, and red onion in a large bowl.',
      'In a small bowl, whisk together olive oil, red wine vinegar, salt, and pepper.',
      'Pour dressing over vegetables and toss gently.',
      'Add feta cheese and fresh mint.',
      'Toss gently to combine.',
      'Refrigerate for at least 30 minutes before serving.',
      'Serve chilled.'
    ],
    servings: 6,
    prepTime: 15,
    cookTime: 0,
    difficulty: 'easy',
    tags: ['salad', 'vegetables', 'cold', 'low-carb', 'refresh'],
    nutritionInfo: {
      calories: 180,
      carbs: 10,
      protein: 6,
      fat: 13,
      fiber: 2,
      sugar: 5
    },
    diabetesFriendly: true
  },
  {
    name: 'Herb-Roasted Chicken Thighs with Root Vegetables',
    description: 'Juicy, flavorful roasted chicken thighs (skin-on for more flavor) with low-glycemic root vegetables.',
    ingredients: [
      '8 bone-in, skin-on chicken thighs',
      '2 cups Brussels sprouts, halved',
      '1 cup celery root, cubed',
      '1 large onion, quartered',
      '4 cloves garlic, smashed',
      '3 tablespoons olive oil',
      '1 tablespoon fresh rosemary',
      '1 tablespoon fresh thyme',
      '1 teaspoon paprika',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Preheat oven to 425°F.',
      'Toss Brussels sprouts, celery root, onion, and garlic with 2 tablespoons olive oil, rosemary, thyme, salt, and pepper.',
      'Spread vegetables on a large roasting pan.',
      'Season chicken thighs with paprika, salt, and pepper.',
      'Rub with remaining olive oil.',
      'Place chicken on top of vegetables.',
      'Roast for 40-45 minutes until chicken is golden and cooked through.',
      'Let rest for 5 minutes before serving.'
    ],
    servings: 4,
    prepTime: 15,
    cookTime: 45,
    difficulty: 'medium',
    tags: ['chicken', 'roasted', 'vegetables', 'herbs', 'comfort-food'],
    nutritionInfo: {
      calories: 480,
      carbs: 15,
      protein: 52,
      fat: 22,
      fiber: 3,
      sugar: 4
    },
    diabetesFriendly: true
  }
];
