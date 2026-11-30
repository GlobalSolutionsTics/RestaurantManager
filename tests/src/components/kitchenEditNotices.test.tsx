import { KitchenEditNotices } from "@/components/OrderKitchen/KitchenEditNotices";
import type { TResponseOrders } from "@/types/menu.types";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { fireEvent, render, screen, within } from "@testing-library/react";

it("[OK] shows only matching notices and remembers acceptance on the kitchen screen", () => {
  const order: TResponseOrders = {
    uuid: "order-1",
    name: "",
    dishes: 0,
    dishesDescription: [],
    status: "ORDEN EDITADA",
    tableNumber: 7,
    kitchenEditNotices: {
      unrelated: { kitchens: ["cocina"] },
      assigned: { kitchens: ["barra"] },
    },
  };
  const takeout = {
    ...order,
    uuid: "order-2",
    tableNumber: DEFAULT_TABLE_LLEVAR,
    kitchenEditNotices: { takeout: { kitchens: ["barra"] } },
  };
  const view = render(
    <KitchenEditNotices orders={[order, takeout]} kitchen='barra' />,
  );
  expect(
    screen.getByRole("dialog", {
      name: "Tu platillo de la mesa 7 fue editado, revisalo por favor",
    }),
  ).toBeTruthy();
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: "Aceptar" }),
  );
  expect(
    screen.getByRole("dialog", {
      name: "Tu platillo para llevar fue editado, revisalo por favor",
    }),
  ).toBeTruthy();
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: "Aceptar" }),
  );
  view.unmount();
  render(<KitchenEditNotices orders={[order, takeout]} kitchen='barra' />);
  expect(screen.queryByRole("dialog")).toBeNull();
  localStorage.clear();
});
