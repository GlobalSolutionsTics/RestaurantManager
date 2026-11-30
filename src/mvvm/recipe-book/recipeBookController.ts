import { collection, doc, getDocs, runTransaction } from "firebase/firestore";
import { firestore } from "@firebase/config";
import { DB_RECIPES } from "@models/names";
import { EDbNames } from "@/enums/db.enum";
import FirestoreController from "@/pages/api/controllers/firestore.controller";
import type { TInventoryProduct } from "@/pages/api/types/product.type";
import type { Recipe, RecipeIngredient, RecipeInput } from "./domain";

export class RecipeBookController {
  private recipes = collection(firestore, DB_RECIPES);

  async list() {
    const snapshot = await getDocs(this.recipes);
    return snapshot.docs.map(
      (entry) => ({ ...entry.data(), id: entry.id }) as Recipe,
    );
  }

  async inventory(): Promise<RecipeIngredient[]> {
    const store = new FirestoreController(EDbNames.DB_INVENTORY, "products");
    const products =
      (await store.list<TInventoryProduct>()) as TInventoryProduct[];
    return products.flatMap(({ uuid, name, measurement, isDeleted }) =>
      uuid && isDeleted === false ? [{ id: uuid, name, measurement }] : [],
    );
  }

  async save(input: RecipeInput, create: boolean) {
    const { id, name, steps, ingredientIds } = input;
    const reference = doc(this.recipes, id);
    const active = new Map(
      (await this.inventory()).map((item) => [item.id, item]),
    );
    return runTransaction(firestore, async (transaction) => {
      const snapshot = await transaction.get(reference);
      const existing = snapshot.data() as Recipe | undefined;
      if (create && existing) return { status: 200, data: existing };
      if (!create && !existing)
        return { status: 404, message: "La receta ya no existe." };

      const ingredients: RecipeIngredient[] = [];
      for (const ingredientId of ingredientIds) {
        const item =
          active.get(ingredientId) ??
          existing?.ingredients.find(({ id }) => id === ingredientId);
        if (!item)
          return {
            status: 400,
            message:
              "Uno de los productos ya no está disponible en inventario.",
          };
        ingredients.push(item);
      }
      const data: Recipe = { id, name, steps, ingredients };
      transaction.set(reference, data);
      return { status: create ? 201 : 200, data };
    });
  }

  async remove(id: string) {
    const reference = doc(this.recipes, id);
    await runTransaction(firestore, async (transaction) => {
      const snapshot = await transaction.get(reference);
      if (snapshot.exists()) transaction.delete(reference);
    });
  }
}
