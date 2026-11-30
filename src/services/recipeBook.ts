import type {
  Recipe,
  RecipeIngredient,
  RecipeInput,
} from "@/mvvm/recipe-book/domain";
import { TOKEN_ID } from "@/utils/strings";

async function request<T>(
  method: string,
  payload?: unknown,
  query = "",
): Promise<T> {
  const token = sessionStorage.getItem(TOKEN_ID);
  if (!token) throw new Error("Inicia sesión para acceder al recetario.");
  const response = await fetch(`/api/recipe-book/v1${query}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: payload === undefined ? undefined : JSON.stringify(payload),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.message ?? "No se pudo conectar con el recetario.");
  return result.data;
}

export const recipeBookService = {
  list: () => request<Recipe[]>("GET"),
  inventory: () =>
    request<RecipeIngredient[]>("GET", undefined, "?resource=inventory"),
  save: (input: RecipeInput, editing: boolean) =>
    request<Recipe>(editing ? "PUT" : "POST", input),
  remove: (id: string) => request<{ id: string }>("DELETE", { id }),
};
