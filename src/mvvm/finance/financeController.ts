import { RT_ORDER_TABLE_NAME } from "@models/names";
import { getAuth, signInAnonymously } from "firebase/auth";
import { get, ref } from "firebase/database";
import type { FinancialResponse } from "@/ui/financial/type";
import { realtimeDB } from "@firebase/config";
import type {
  DbFormatDate,
  StoredFinancialOrder,
  StoredFinancialOrders,
} from "./domain";
import { normalizeFinancialOrder } from "./financeAdapter";

let signIn: ReturnType<typeof signInAnonymously> | undefined;

export const getOrdersByDate = async (
  dates: DbFormatDate[],
): Promise<FinancialResponse[]> => {
  const auth = getAuth();
  if (!auth.currentUser) {
    signIn ??= signInAnonymously(auth).finally(() => {
      signIn = undefined;
    });
    await signIn;
  }

  const report: FinancialResponse[] = dates.map(({ fullDate }) => ({
    date: fullDate,
    data: [],
  }));
  const orders = new Map<
    string,
    {
      order: StoredFinancialOrder;
      bucket: FinancialResponse;
      updatedAt: number;
    }
  >();
  for (const bucket of report) {
    const snapshot = await get(
      ref(realtimeDB, `${RT_ORDER_TABLE_NAME}/${bucket.date}`),
    );
    const records: StoredFinancialOrders | null = snapshot.val();
    for (const [key, order] of Object.entries(records ?? {})) {
      if (!order) continue;
      const uuid = order.uuid || key;
      const lastUpdate = Date.parse(order.updateAt ?? "");
      const updatedAt = Number.isFinite(lastUpdate)
        ? lastUpdate
        : Date.parse(order.creatAt ?? "") || 0;
      const previous = orders.get(uuid);
      if (!previous || updatedAt > previous.updatedAt) {
        orders.set(uuid, { order: { ...order, uuid }, bucket, updatedAt });
      }
    }
  }

  // Deduplicate before checking status so a newer canceled copy supersedes a closed one.
  orders.forEach(({ order, bucket }) => {
    const normalized = normalizeFinancialOrder(order, bucket.date);
    if (normalized) bucket.data.push(normalized);
  });
  return report;
};
