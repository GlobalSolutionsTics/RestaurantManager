import { StatusEnum } from "@/enums/states.enum";
import type { DishesWithOrder } from "@/pages/api/types/Order/order.type";
import { isDishSent } from "./kitchenOrder";
import { canEditReviewPrice } from "./orderReviewPrice";

export function getOrderDishEditPermissions(
  status: string,
  dish: DishesWithOrder,
) {
  const active =
    status === StatusEnum.SEND ||
    status === StatusEnum.EDITED ||
    status === StatusEnum.IN_PROGRESS;
  return {
    details: active && isDishSent(dish.status),
    price:
      (active || status === StatusEnum.ORDER_READY) && canEditReviewPrice(dish),
  };
}

export function getOrderDishChanges(
  original: DishesWithOrder,
  next: Pick<DishesWithOrder, "name" | "number" | "price">,
) {
  return {
    details: original.name !== next.name || original.number !== next.number,
    price: original.price !== next.price,
  };
}
