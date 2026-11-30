export type RecipeStep = {
  text: string;
  format: "normal" | "bold" | "italic";
};

export type RecipeIngredient = {
  id: string;
  name: string;
  measurement: string;
};

export type Recipe = {
  id: string;
  name: string;
  steps: RecipeStep[];
  ingredients: RecipeIngredient[];
};

export type RecipeInput = Omit<Recipe, "ingredients"> & {
  ingredientIds: string[];
};
