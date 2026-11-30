import { validate as isUuid } from "uuid";
import type { RecipeInput, RecipeStep } from "./domain";

export class RecipeBookAdapter {
  static parse(value: unknown): RecipeInput | null {
    if (!value || typeof value !== "object") return null;
    const { id, name, steps, ingredientIds } = value as Partial<RecipeInput>;
    if (
      typeof id !== "string" ||
      !isUuid(id) ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 120 ||
      !Array.isArray(steps) ||
      !steps.length ||
      steps.length > 50 ||
      !Array.isArray(ingredientIds) ||
      !ingredientIds.length ||
      ingredientIds.length > 100 ||
      !ingredientIds.every(
        (item) =>
          typeof item === "string" && item.length > 0 && item.length <= 128,
      )
    )
      return null;

    const cleanSteps: RecipeStep[] = [];
    for (const step of steps) {
      if (
        !step ||
        typeof step.text !== "string" ||
        !step.text.trim() ||
        step.text.length > 2000 ||
        (step.format !== "normal" &&
          step.format !== "bold" &&
          step.format !== "italic")
      )
        return null;
      cleanSteps.push({ text: step.text.trim(), format: step.format });
    }
    return {
      id,
      name: name.trim(),
      steps: cleanSteps,
      ingredientIds: Array.from(new Set(ingredientIds)),
    };
  }
}
