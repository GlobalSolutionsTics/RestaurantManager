import { ExpenseAdapter } from "@/mvvm/expenses/expenseAdapter";
import type { Expense } from "@/mvvm/expenses/domain";
import { expenseRecords } from "@/services/expenseRecords";
import dayjs from "@lib/dayjs";
import { useCallback, useEffect, useRef, useState } from "react";
import { v4 as uuid } from "uuid";
import type { ExpenseDraft } from "../interfaces";

export function useExpenseRecords() {
  const [records, setRecords] = useState<Expense[]>([]);
  const [tab, setTab] = useState<"fixed" | "variable">("fixed");
  const [date, setDate] = useState(() => dayjs().tz().format("YYYY-MM-DD"));
  const [draft, setDraft] = useState<ExpenseDraft | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [listError, setListError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setListError("");
    try {
      setRecords(await expenseRecords.list());
    } catch {
      setListError("No se pudo cargar el listado de gastos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openEditor(item?: Expense) {
    setError("");
    setNotice("");
    setEditing(Boolean(item));
    setDraft({
      id: item?.id ?? uuid(),
      kind: item?.kind ?? (tab === "fixed" ? "payroll" : "variable"),
      name: item?.name ?? "",
      date: item?.date ?? dayjs().tz().format("YYYY-MM-DD"),
      amount: item ? (item.cents / 100).toFixed(2) : "",
      frequency: item && item.kind !== "variable" ? item.frequency : "monthly",
      youthProgram: item?.kind === "payroll" && item.youthProgram,
      description: item?.kind === "other" ? item.description : "",
    });
  }

  const zeroPayroll = draft?.kind === "payroll" && draft.youthProgram;
  const input =
    draft && (zeroPayroll || /^\d+(?:\.\d{1,2})?$/.test(draft.amount))
      ? ExpenseAdapter.parse({
          ...draft,
          cents: zeroPayroll ? 0 : Math.round(Number(draft.amount) * 100),
        })
      : null;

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
          : "No se pudo completar la operación.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function save() {
    if (!draft || !input) return;
    return mutate(async () => {
      const saved = await expenseRecords.save(
        { ...input, id: draft.id },
        editing,
      );
      setRecords((current) => [
        ...current.filter(({ id }) => id !== saved.id),
        saved,
      ]);
      setDraft(null);
      setNotice(editing ? "Gasto actualizado." : "Gasto registrado.");
    });
  }

  function confirmDelete(item: Expense) {
    setError("");
    setNotice("");
    setDeleting(item);
  }

  function remove() {
    if (!deleting) return;
    return mutate(async () => {
      await expenseRecords.remove(deleting.id);
      setRecords((current) => current.filter(({ id }) => id !== deleting.id));
      setDeleting(null);
      setNotice("Gasto eliminado.");
    });
  }

  const visible = records
    .filter((item) => (item.kind === "variable") === (tab === "variable"))
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || a.name.localeCompare(b.name, "es"),
    );
  const daily = ExpenseAdapter.onDate(records, date);
  const fixed = daily.reduce(
    (sum, item) => sum + (item.kind === "fixed" ? item.cents : 0),
    0,
  );
  const variable = daily.reduce(
    (sum, item) => sum + (item.kind === "variable" ? item.cents : 0),
    0,
  );

  return {
    visible,
    tab,
    setTab,
    date,
    setDate,
    fixed,
    variable,
    draft,
    setDraft,
    editing,
    deleting,
    setDeleting,
    loading,
    busy,
    error,
    listError,
    notice,
    load,
    openEditor,
    confirmDelete,
    save,
    remove,
    canSave: Boolean(input),
    zeroPayroll,
  };
}
