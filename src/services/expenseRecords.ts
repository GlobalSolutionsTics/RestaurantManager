import type { Expense } from "@/mvvm/expenses/domain";
import { TOKEN_ID } from "@/utils/strings";

async function request<T>(method: string, payload?: unknown): Promise<T> {
  const token = sessionStorage.getItem(TOKEN_ID);
  if (!token) throw new Error("Inicia sesión para administrar gastos.");
  const response = await fetch("/api/expenses/v1", {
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
    throw new Error(result.message ?? "No se pudo completar la operación.");
  return result.data;
}

export const expenseRecords = {
  list: () => request<Expense[]>("GET"),
  save: (value: Expense, editing: boolean) =>
    request<Expense>(editing ? "PUT" : "POST", value),
  remove: (id: string) => request<{ id: string }>("DELETE", { id }),
};
