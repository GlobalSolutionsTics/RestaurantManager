export type ExpenseFrequency = "monthly" | "biweekly" | "yearly";

type ExpenseBase = { id: string; name: string; date: string; cents: number };
export type Expense =
  | (ExpenseBase & { kind: "variable" })
  | (ExpenseBase & {
      kind: "payroll";
      youthProgram: boolean;
      frequency: ExpenseFrequency;
    })
  | (ExpenseBase & {
      kind: "other";
      description: string;
      frequency: ExpenseFrequency;
    });

export type ExpenseOccurrence = {
  id: string;
  name: string;
  kind: "fixed" | "variable";
  cents: number;
};

export type ExpenseInput = {
  [Kind in Expense["kind"]]: Omit<Extract<Expense, { kind: Kind }>, "id">;
}[Expense["kind"]];
