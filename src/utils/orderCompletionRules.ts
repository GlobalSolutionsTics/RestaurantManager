import { StatusEnum } from "@/enums/states.enum";
import type { TResponseOrders } from "@/types/menu.types";

type OrderState = Pick<TResponseOrders, "status" | "payment">;

export function hasRegisteredOrderPayment(payment: OrderState["payment"]) {
  return Boolean(
    payment && typeof payment === "object" && !Array.isArray(payment),
  );
}

export function canFinalizeOrder({ status, payment }: OrderState) {
  return (
    status === StatusEnum.ORDER_READY && hasRegisteredOrderPayment(payment)
  );
}

export function canCancelOrder(order: OrderState) {
  return (
    order.status !== StatusEnum.CLOSED &&
    order.status !== StatusEnum.CANCELED &&
    !canFinalizeOrder(order)
  );
}
