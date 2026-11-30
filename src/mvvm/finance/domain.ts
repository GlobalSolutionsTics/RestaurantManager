import type { FinancialDish, FinancialPayment } from "@/ui/financial/type";
import type {
  DinersDivisioTotal,
  StoredPayment,
  TOrder,
} from "@/pages/api/types/Order/order.type";

export type DbFormatDate = {
  year: string;
  month: string;
  day: string;
  fullDate: string;
};

export type StoredFinancialOrder = Pick<
  TOrder,
  "uuid" | "waiter" | "tableNumber" | "creatAt" | "updateAt" | "version"
> & {
  status: string;
  payment?: StoredPayment | null;
  diners?: TOrder["diners"];
  dinersDivisionTotal?: RealtimeList<StoredDinerDivision>;
  dishesDescription?: RealtimeList<StoredFinancialDish>;
  discount?: number | string;
  propine?: number | string;
  payWith?: number | string;
  shift?: number | string;
  paymentType?: string;
};

export type RealtimeList<T> = Record<string, T | null> | (T | null)[] | null;

type StoredDinerDivision = Pick<DinersDivisioTotal, "diner" | "total"> & {
  dishes?: RealtimeList<StoredFinancialDish>;
};

export type StoredFinancialDish = {
  uuid?: string;
  type?: string;
  name: string;
  number: number | string;
  price: number | string;
};

export type StoredFinancialOrders = Record<string, StoredFinancialOrder | null>;

export type FinancialPaymentCalculator = (
  order: StoredFinancialOrder,
  dishes: FinancialDish[],
) => FinancialPayment | null;
