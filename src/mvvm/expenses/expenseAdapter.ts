import { parseReportDate } from "@/mvvm/finance/financeAdapter";
import type { Expense, ExpenseInput, ExpenseOccurrence } from "./domain";

export class ExpenseAdapter {
  static parse(value: unknown): ExpenseInput | null {
    if (!value || typeof value !== "object") return null;
    const { kind, name, date, cents, frequency, youthProgram, description } =
      value as Record<string, unknown>;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 120 ||
      typeof date !== "string" ||
      !parseReportDate(date) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      typeof cents !== "number" ||
      !Number.isSafeInteger(cents) ||
      cents < 0 ||
      cents > 99999999999
    )
      return null;
    const base = { name: name.trim(), date, cents };
    if (kind === "variable") return { ...base, kind };
    if (
      frequency !== "monthly" &&
      frequency !== "biweekly" &&
      frequency !== "yearly"
    )
      return null;
    if (kind === "payroll" && typeof youthProgram === "boolean") {
      return {
        ...base,
        kind,
        youthProgram,
        frequency,
        cents: youthProgram ? 0 : cents,
      };
    }
    if (
      kind === "other" &&
      typeof description === "string" &&
      description.trim() &&
      description.length <= 500
    ) {
      return { ...base, kind, frequency, description: description.trim() };
    }
    return null;
  }

  static onDate(expenses: Expense[], date: string): ExpenseOccurrence[] {
    const day = parseReportDate(date);
    if (!day) return [];
    const canonical = day.format("YYYY-MM-DD");
    return expenses.flatMap((expense) => {
      if (expense.date > canonical) return [];
      const start = parseReportDate(expense.date);
      if (!start) return [];
      const endOfMonth = day.daysInMonth();
      const anniversary = day.date() === Math.min(start.date(), endOfMonth);
      const applies =
        expense.kind === "variable"
          ? expense.date === canonical
          : expense.frequency === "biweekly"
            ? day.date() === 15 || day.date() === endOfMonth
            : anniversary &&
              (expense.frequency === "monthly" ||
                start.month() === day.month());
      return applies
        ? [
            {
              id: expense.id,
              name: expense.name,
              cents: expense.cents,
              kind: expense.kind === "variable" ? "variable" : "fixed",
            },
          ]
        : [];
    });
  }
}
