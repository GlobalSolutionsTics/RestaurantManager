import type { Expense, ExpenseFrequency } from "@/mvvm/expenses/domain";

export interface ExpenseDraft {
  id: string;
  kind: Expense["kind"];
  name: string;
  description: string;
  date: string;
  amount: string;
  frequency: ExpenseFrequency;
  youthProgram: boolean;
}
