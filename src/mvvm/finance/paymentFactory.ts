import type { FinancialPayment } from "@/ui/financial/type";
import { paymentMethods } from "./constants";
import type {
  FinancialPaymentCalculator,
  StoredFinancialOrder,
} from "./domain";
import { toNumber } from "./numbers";

const money = (value: number) => Math.round(value * 100) / 100;

const calculateLegacy: FinancialPaymentCalculator = (order, dishes) => {
  const subtotal = money(
    dishes.reduce((sum, dish) => sum + dish.price * dish.number, 0),
  );
  const discount = money(toNumber(order.discount));
  const propina = money(toNumber(order.propine));
  return {
    subtotal,
    total: money(subtotal + propina - discount),
    discount,
    propina,
    cortesia: 0,
    received: money(toNumber(order.payWith)),
    change: money(toNumber(order.shift)),
    methods: order.paymentType ? [{ label: order.paymentType }] : [],
  };
};

const calculateVersioned = (
  order: StoredFinancialOrder,
): FinancialPayment | null => {
  const { payment } = order;
  if (!payment) return null;
  if (payment.isIncomplete === true) return null;
  if (
    payment.subtotal == null ||
    payment.total == null ||
    String(payment.subtotal).trim() === "" ||
    String(payment.total).trim() === "" ||
    !Number.isFinite(Number(payment.subtotal)) ||
    !Number.isFinite(Number(payment.total))
  ) {
    throw new Error(`Importes de pago inválidos para la orden ${order.uuid}`);
  }

  return {
    subtotal: money(Number(payment.subtotal)),
    total: money(Number(payment.total)),
    discount: money(toNumber(payment.discount)),
    propina: money(toNumber(payment.propina)),
    cortesia: money(toNumber(payment.cortesia)),
    received: money(toNumber(payment.total_payed)),
    change: money(toNumber(payment.cambio)),
    methods: paymentMethods
      .map(([field, label]) => ({
        label,
        amount: money(
          toNumber(
            field === "tdd" ? payment.tdd ?? payment.mdd : payment[field],
          ),
        ),
      }))
      .filter(({ amount }) => amount > 0),
  };
};

export const createPaymentCalculator = (
  version: StoredFinancialOrder["version"],
): FinancialPaymentCalculator =>
  version === undefined ? calculateLegacy : calculateVersioned;
