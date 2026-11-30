import { firestore } from "@firebase/config";
import { DB_EXPENSE_RECORDS } from "@models/names";
import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import type { Expense, ExpenseInput } from "./domain";

export class ExpenseController {
  private records = collection(firestore, DB_EXPENSE_RECORDS);

  async list(through?: string): Promise<Expense[]> {
    const source = through
      ? query(this.records, where("date", "<=", through))
      : this.records;
    const snapshot = await getDocs(source);
    return snapshot.docs.map(
      (entry) => ({ ...entry.data(), id: entry.id }) as Expense,
    );
  }

  async save(
    id: string,
    input: ExpenseInput,
    creating: boolean,
  ): Promise<Expense | null> {
    const record = doc(this.records, id);
    return runTransaction(firestore, async (transaction) => {
      const current = await transaction.get(record);
      if (creating && current.exists())
        return { ...current.data(), id } as Expense;
      if (!creating && !current.exists()) return null;
      transaction.set(record, input);
      return { ...input, id };
    });
  }

  async remove(id: string) {
    const record = doc(this.records, id);
    await runTransaction(firestore, async (transaction) => {
      if ((await transaction.get(record)).exists()) transaction.delete(record);
    });
  }
}
