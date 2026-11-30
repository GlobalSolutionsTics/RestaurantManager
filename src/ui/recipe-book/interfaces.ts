import type { Dispatch } from "react";
import type { Recipe, RecipeIngredient } from "@/mvvm/recipe-book/domain";

export interface RecipeEditorProps {
  draft: Recipe;
  inventory: RecipeIngredient[];
  inventoryLoading: boolean;
  inventoryError: string;
  busy: boolean;
  editing: boolean;
  onChange: Dispatch<Recipe>;
  onReloadInventory: () => void;
  onCancel: () => void;
  onSave: () => void;
}
