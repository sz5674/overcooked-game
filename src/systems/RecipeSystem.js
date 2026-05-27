// 食材ID定数
export const INGREDIENT = {
  TOMATO: 'tomato',
  LETTUCE: 'lettuce',
  BUN: 'bun',
  PATTY: 'patty',
  ONION: 'onion',
  CHEESE: 'cheese',
};

// 調理アクション
export const ACTION = {
  CHOP: 'chop',   // まな板
  COOK: 'cook',   // コンロ
  NONE: 'none',
};

// ingredient -> 調理後の食材名
export const COOKED = {
  [INGREDIENT.PATTY]: 'cooked_patty',
  [INGREDIENT.ONION]: 'chopped_onion',
  [INGREDIENT.TOMATO]: 'sliced_tomato',
  [INGREDIENT.LETTUCE]: 'chopped_lettuce',
};

export const RECIPES = [
  {
    id: 'burger',
    name: 'バーガー',
    ingredients: ['cooked_patty', INGREDIENT.BUN, 'sliced_tomato'],
    score: 100,
    timeLimit: 60,
  },
  {
    id: 'salad',
    name: 'サラダ',
    ingredients: ['chopped_lettuce', 'sliced_tomato', 'chopped_onion'],
    score: 80,
    timeLimit: 45,
  },
  {
    id: 'cheese_burger',
    name: 'チーズバーガー',
    ingredients: ['cooked_patty', INGREDIENT.BUN, 'sliced_tomato', INGREDIENT.CHEESE],
    score: 150,
    timeLimit: 75,
  },
];

export function getRecipeById(id) {
  return RECIPES.find((r) => r.id === id);
}

export function matchRecipe(ingredientList) {
  return RECIPES.find((recipe) => {
    if (recipe.ingredients.length !== ingredientList.length) return false;
    const sorted = [...recipe.ingredients].sort();
    const input = [...ingredientList].sort();
    return sorted.every((v, i) => v === input[i]);
  });
}
