import { ExpenseAdapter } from "@/mvvm/expenses/expenseAdapter";
import type { Expense } from "@/mvvm/expenses/domain";

const recurring = {
  kind: "other",
  description: "Rent",
  name: "Rent",
  cents: 120000,
} as const;
const expenses: Expense[] = [
  { ...recurring, id: "month", date: "2026-01-31", frequency: "monthly" },
  { ...recurring, id: "half", date: "2026-02-16", frequency: "biweekly" },
  { ...recurring, id: "year", date: "2024-02-29", frequency: "yearly" },
  { id: "once", kind: "variable", name: "Gas", cents: 200, date: "2026-02-28" },
];

it.each([
  ["2025-02-28", ["year"]],
  ["2026-02-15", []],
  ["2026-02-28", ["month", "half", "year", "once"]],
  ["2026-03-15", ["half"]],
  ["2026-03-31", ["month", "half"]],
  ["2028-02-29", ["month", "half", "year"]],
] as const)("[OK] schedules only due expenses on %s", (date, ids) => {
  expect(ExpenseAdapter.onDate(expenses, date).map(({ id }) => id)).toEqual(
    ids,
  );
});

it("[OK] forces youth payroll to zero and rejects invalid input", () => {
  const input = {
    kind: "payroll",
    name: " Worker ",
    date: "2026-02-28",
    cents: 150,
    youthProgram: true,
    frequency: "monthly",
  };
  expect(ExpenseAdapter.parse(input)).toMatchObject({
    name: "Worker",
    cents: 0,
  });
  expect(ExpenseAdapter.parse({ ...input, date: "2026-02-29" })).toBeNull();
  expect(ExpenseAdapter.parse({ ...input, cents: -1 })).toBeNull();
  expect(ExpenseAdapter.parse({ ...input, frequency: "weekly" })).toBeNull();
});
