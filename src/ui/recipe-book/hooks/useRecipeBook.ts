import { useCallback, useEffect, useRef, useState } from "react";
import { v4 as uuid } from "uuid";
import type { Recipe, RecipeIngredient } from "@/mvvm/recipe-book/domain";
import { recipeBookService } from "@/services/recipeBook";

export function useRecipeBook() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [inventory, setInventory] = useState<RecipeIngredient[]>([]);
  const [draft, setDraft] = useState<Recipe | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [inventoryError, setInventoryError] = useState("");
  const pending = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRecipes(await recipeBookService.list());
    } catch {
      setError("No se pudo cargar el listado de recetas.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadInventory = useCallback(async () => {
    setInventoryLoading(true);
    setInventoryError("");
    try {
      setInventory(await recipeBookService.inventory());
    } catch {
      setInventoryError("No se pudo cargar el inventario.");
    } finally {
      setInventoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openEditor(recipe?: Recipe) {
    setEditing(Boolean(recipe));
    setDraft(
      recipe ?? {
        id: uuid(),
        name: "",
        steps: [{ text: "", format: "normal" }],
        ingredients: [],
      },
    );
    void loadInventory();
  }

  async function mutate(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "No se pudo guardar el cambio.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function save() {
    if (!draft) return;
    return mutate(async () => {
      const { ingredients, ...fields } = draft;
      const saved = await recipeBookService.save(
        { ...fields, ingredientIds: ingredients.map(({ id }) => id) },
        editing,
      );
      setRecipes((current) => [
        ...current.filter(({ id }) => id !== saved.id),
        saved,
      ]);
      setDraft(null);
    });
  }

  function remove() {
    if (!deleting) return;
    return mutate(async () => {
      await recipeBookService.remove(deleting.id);
      setRecipes((current) => current.filter(({ id }) => id !== deleting.id));
      setDeleting(null);
    });
  }

  return {
    recipes,
    inventory,
    draft,
    setDraft,
    editing,
    deleting,
    setDeleting,
    loading,
    inventoryLoading,
    busy,
    error,
    inventoryError,
    load,
    loadInventory,
    openEditor,
    save,
    remove,
  };
}
