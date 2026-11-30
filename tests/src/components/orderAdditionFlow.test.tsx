import "@testing-library/jest-dom";
import { useOrderForEditing } from "@/hooks/Orders/useOrderForEditing";
import AddOrderPage from "@/pages/orders/add/[id]";
import AdditionReviewPage from "@/pages/orders/add/[id]/send";
import EditOrderPage from "@/pages/orders/edit/[id]";
import { StatusEnum } from "@/enums/states.enum";
import FinishOrderPage from "@/pages/orders/finishOrder";
import orderCreate, {
  setCreateDishSelection,
  setCreateTableRDX,
} from "@/store/slices/create.order.slice";
import { getDishCatalog } from "@/services/dishes";
import {
  createOrder,
  sendApplicationOrderAdd,
  sendApplicationOrderEdit,
} from "@/services/order";
import ordersDishes from "@/store/slices/orders.slice";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { TOKEN_ID } from "@/utils/strings";
import { configureStore } from "@reduxjs/toolkit";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";

const mockRouter = {
  query: { id: "order-1" },
  push: jest.fn(),
  replace: jest.fn(),
};
jest.mock("next/router", () => ({ useRouter: () => mockRouter }));
jest.mock("@/pages/admin/components/protectPage", () => ({
  __esModule: true,
  default: ({ children }: React.PropsWithChildren) => children,
}));
jest.mock("@/hooks/Orders/useOrderForEditing", () => ({
  useOrderForEditing: jest.fn(),
}));
jest.mock("@/services/dishes", () => ({ getDishCatalog: jest.fn() }));
jest.mock("@/services/order", () => ({
  createOrder: jest.fn(),
  sendApplicationOrderAdd: jest.fn(),
  sendApplicationOrderEdit: jest.fn(),
}));

afterEach(() => {
  jest.clearAllMocks();
  sessionStorage.removeItem(TOKEN_ID);
  document.cookie =
    "restaurant-review-tour-addition-mesero=; Max-Age=0; Path=/";
});

it("preserves added dishes and their submission ID across review, back navigation and a retry", async () => {
  const dish = {
    uuid: "cafe",
    name: "Café",
    type: "bebidas",
    price: 0,
    isUniquePrice: true,
    kitchenType: "barra",
  };
  const variable = {
    ...dish,
    uuid: "jugo",
    name: "Jugo",
    price: 25,
    isUniquePrice: false,
  };
  jest.mocked(useOrderForEditing).mockReturnValue({
    uuid: "order-1",
    name: "",
    tableNumber: 4,
    dishes: 1,
    dishesDescription: [{ ...dish, number: 1 }],
    status: "ORDEN ENVIADA",
  });
  jest
    .mocked(getDishCatalog)
    .mockResolvedValue([
      { id: "bebidas", value: "Bebidas", dishes: [dish, variable] },
    ]);
  jest
    .mocked(sendApplicationOrderAdd)
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  const store = configureStore({
    reducer: { ordersDishes, user: () => ({ uuid: "mesero", type: "mesero" }) },
  });
  sessionStorage.setItem(TOKEN_ID, "token");
  document.cookie = "restaurant-review-tour-addition-mesero=1; Path=/";
  const view = render(
    <Provider store={store}>
      <AddOrderPage />
    </Provider>,
  );
  fireEvent.click(
    await screen.findByRole("button", { name: "Agregar una unidad de Café" }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Agregar una unidad de Café" }),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Agregar una unidad de Jugo" }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Revisar adición" }));
  expect(mockRouter.push).toHaveBeenCalledWith("/orders/add/order-1/send");
  const draft = store.getState().ordersDishes.additionDraft;

  view.rerender(
    <Provider store={store}>
      <AdditionReviewPage />
    </Provider>,
  );
  expect(
    screen.getByRole("link", { name: "Volver a platillos" }),
  ).toHaveAttribute("href", "/orders/add/order-1");

  view.rerender(
    <Provider store={store}>
      <AddOrderPage />
    </Provider>,
  );
  expect(
    await screen.findByRole("button", { name: "Quitar una unidad de Café" }),
  ).toBeEnabled();
  expect(store.getState().ordersDishes.additionDraft).toEqual(draft);

  view.rerender(
    <Provider store={store}>
      <AdditionReviewPage />
    </Provider>,
  );
  expect(screen.getAllByText("Precio variable")).toHaveLength(1);
  expect(
    screen.getByText(
      "Las unidades nuevas de platillos que ya están en la orden se sumarán a los pendientes.",
    ),
  ).toBeVisible();
  fireEvent.click(screen.getAllByRole("button", { name: "Editar Café" })[0]);
  expect(
    screen.getByRole("spinbutton", { name: "Precio unitario" }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Aplicar cambios" }));
  fireEvent.click(screen.getByRole("button", { name: "Editar Jugo" }));
  const price = screen.getByRole("spinbutton", { name: "Precio unitario" });
  expect(price).toBeEnabled();
  fireEvent.change(price, { target: { value: "-1" } });
  expect(
    screen.getByRole("button", { name: "Aplicar cambios" }),
  ).toBeDisabled();
  fireEvent.change(price, { target: { value: "40" } });
  fireEvent.click(screen.getByRole("button", { name: "Aplicar cambios" }));
  fireEvent.click(screen.getByRole("button", { name: "Desglosar platillos" }));
  const titles = screen.getAllByRole("textbox", { name: "Título" });
  expect(titles).toHaveLength(3);
  fireEvent.change(titles[1], { target: { value: "Café especial" } });
  fireEvent.click(screen.getByRole("button", { name: "Actualizar platillos" }));
  expect(screen.getByRole("heading", { name: "Café especial" })).toBeVisible();
  const notes = screen.getByRole("textbox", {
    name: "Notas de la orden para cocina",
  });
  fireEvent.change(notes, { target: { value: " Sin azúcar " } });
  fireEvent.click(screen.getByRole("button", { name: "Enviar adición" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "No se pudo enviar",
  );
  expect(
    screen.getByRole("button", { name: "Desglosar platillos" }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Enviar adición" }));
  await waitFor(() =>
    expect(mockRouter.replace).toHaveBeenCalledWith("/orders/myOrders"),
  );
  expect(sendApplicationOrderAdd).toHaveBeenCalledTimes(2);
  expect(jest.mocked(sendApplicationOrderAdd).mock.calls[0]).toEqual(
    jest.mocked(sendApplicationOrderAdd).mock.calls[1],
  );
  expect(
    jest.mocked(sendApplicationOrderAdd).mock.calls[1][2].modifications,
  ).toMatchObject({
    submissionId: draft?.submissionId,
    notes: "Sin azúcar",
    dishesDescription: [
      { ...dish, number: 1 },
      { ...dish, number: 1, name: "Café especial" },
      { ...variable, number: 1, price: 40 },
    ],
  });
  expect(store.getState().ordersDishes.additionDraft).toBeUndefined();
});

it("[OK] reviews table and takeout orders and sends edited dish names to the kitchen", async () => {
  jest
    .mocked(createOrder)
    .mockResolvedValue({ error: false, message: "created-order" });
  const store = configureStore({
    reducer: { orderCreate, user: () => ({ uuid: "mesero", type: "mesero" }) },
  });
  store.dispatch(setCreateTableRDX(4));
  store.dispatch(
    setCreateDishSelection([
      {
        uuid: "coffee",
        type: "bebidas",
        name: "Café",
        isUniquePrice: true,
        price: 0,
        number: 1,
      },
      {
        uuid: "juice",
        type: "bebidas",
        name: "Jugo",
        isUniquePrice: false,
        price: 25,
        number: 1,
      },
    ]),
  );
  render(
    <Provider store={store}>
      <FinishOrderPage />
    </Provider>,
  );
  expect(
    screen.queryByRole("spinbutton", { name: "Precio unitario de Café" }),
  ).not.toBeInTheDocument();
  const price = screen.getByRole("spinbutton", {
    name: "Precio unitario de Jugo",
  });
  fireEvent.change(price, { target: { value: "-1" } });
  expect(
    store.getState().orderCreate.dishesDescription.map((dish) => dish.price),
  ).toEqual([0, 25]);
  fireEvent.change(price, { target: { value: "40" } });
  expect(
    store.getState().orderCreate.dishesDescription.map((dish) => dish.price),
  ).toEqual([0, 40]);
  const dishes = screen.getByRole("region", { name: "Platillos" });
  expect(within(dishes).getByText("1 × $40.00")).toBeVisible();
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("heading", { name: "Mesa" })).toBeVisible();
  expect(within(header).getByText("4")).toBeVisible();

  act(() => store.dispatch(setCreateTableRDX(DEFAULT_TABLE_LLEVAR)));
  expect(
    within(header).getByRole("heading", { name: "Para llevar" }),
  ).toBeVisible();
  expect(within(header).getByTestId("ShoppingBagOutlinedIcon")).toBeVisible();

  const name = within(dishes).getAllByRole("textbox", {
    name: "Nombre del platillo",
  })[0];
  act(() => name.focus());
  fireEvent.change(name, { target: { value: " " } });
  expect(screen.getByRole("button", { name: "Enviar orden" })).toBeDisabled();
  fireEvent.change(name, { target: { value: " Café frío " } });
  expect(name).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Enviar orden" }));
  await waitFor(() =>
    expect(createOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        tableNumber: DEFAULT_TABLE_LLEVAR,
        dishesDescription: [
          expect.objectContaining({ name: "Café frío", price: 0 }),
          expect.objectContaining({ name: "Jugo", price: 40 }),
        ],
      }),
      expect.any(String),
    ),
  );
});

it("[OK] cancels a kitchen warning without sending and saves after confirmation", async () => {
  const dish = {
    name: "Taco",
    number: 1,
    price: 20,
    type: "comida",
    isUniquePrice: true,
  };
  jest.mocked(useOrderForEditing).mockReturnValue({
    uuid: "order-1",
    status: StatusEnum.IN_PROGRESS,
    dishesDescription: [dish],
    dishes: 1,
    name: "",
    tableNumber: 4,
  });
  jest.mocked(sendApplicationOrderEdit).mockResolvedValue(true);
  const store = configureStore({
    reducer: { user: () => ({ uuid: "mesero" }) },
  });
  sessionStorage.setItem(TOKEN_ID, "token");
  render(
    <Provider store={store}>
      <EditOrderPage />
    </Provider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Editar Taco" }));
  expect(
    screen.getByRole("spinbutton", { name: "Precio unitario" }),
  ).toBeDisabled();
  fireEvent.change(
    screen.getByRole("textbox", { name: "Nombre del platillo" }),
    { target: { value: "Taco especial" } },
  );
  fireEvent.click(screen.getByRole("button", { name: "Aplicar cambios" }));
  fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
  const dialog = screen.getByRole("dialog", {
    name: "Avisa a cocina sobre este cambio ya que la orden está iniciada",
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
  expect(sendApplicationOrderEdit).not.toHaveBeenCalled();

  fireEvent.click(
    await screen.findByRole("button", { name: "Guardar cambios" }),
  );
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: "Aceptar" }),
  );
  await waitFor(() =>
    expect(mockRouter.replace).toHaveBeenCalledWith("/orders/myOrders"),
  );
  expect(sendApplicationOrderEdit).toHaveBeenCalledTimes(1);
  expect(sendApplicationOrderEdit).toHaveBeenCalledWith("token", "order-1", {
    waiter: "mesero",
    modifications: {
      orderUUID: "order-1",
      originalDishes: [dish],
      dishesDescription: [{ ...dish, name: "Taco especial" }],
      confirmedKitchenChange: true,
    },
  });
});
