/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */

import "@testing-library/jest-dom";
import OrdersPage from "@/pages/admin/orders";
import { StatusEnum } from "@/enums/states.enum";
import store from "@/store/store";
import { validateTokneService } from "@/services/auth";
import { updateOrderService } from "@/services/order";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { TOKEN_ID } from "@/utils/strings";
import { RT_ORDER_TABLE_NAME } from "@models/names";
import { getAuth, signInAnonymously } from "firebase/auth";
import { onValue, ref, type DataSnapshot } from "firebase/database";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";

jest.mock("next/router", () => {
  const router = { pathname: "/admin/orders", push: jest.fn() };
  return { useRouter: () => router };
});
jest.mock("@/services/auth", () => ({ validateTokneService: jest.fn() }));
jest.mock("@/services/order", () => ({ updateOrderService: jest.fn() }));
jest.mock("@firebase/config", () => ({ realtimeDB: {} }));
jest.mock("firebase/auth", () => ({
  getAuth: jest.fn(),
  signInAnonymously: jest.fn(),
}));
jest.mock("firebase/database", () => ({
  onValue: jest.fn(),
  ref: jest.fn(),
}));

const session = `header.${btoa(
  JSON.stringify({ type: "admin", name: "Admin", uuid: "user" }),
)}.signature`;
const order = {
  name: "",
  dishes: 1,
  dishesDescription: [
    {
      uuid: "dish",
      type: "food",
      isUniquePrice: true,
      name: "Tostada",
      price: 32,
      number: 1,
    },
  ],
};
const sent = {
  ...order,
  uuid: "sent",
  orderId: 2,
  tableNumber: 2,
  status: StatusEnum.SEND,
};
const ready = {
  ...order,
  uuid: "ready",
  orderId: 1,
  tableNumber: 1,
  status: StatusEnum.ORDER_READY,
};
const payment = { total: 0 };
const paidReady = { ...ready, payment };
const canceled = {
  ...order,
  uuid: "canceled",
  orderId: 4,
  tableNumber: 4,
  status: StatusEnum.CANCELED,
};
const closed = {
  ...order,
  uuid: "closed",
  orderId: 3,
  tableNumber: DEFAULT_TABLE_LLEVAR,
  name: "Cliente",
  status: StatusEnum.CLOSED,
};

function emit(orders: unknown, index = 0) {
  const receive = jest.mocked(onValue).mock.calls[index][1];
  act(() => receive({ val: () => orders } as DataSnapshot));
}

function renderPage() {
  return render(
    <Provider store={store}>
      <OrdersPage />
    </Provider>,
  );
}

function card(name: string | RegExp) {
  return within(screen.getByRole("heading", { name }).closest("li")!);
}

beforeEach(() => {
  jest.clearAllMocks();
  sessionStorage.setItem(TOKEN_ID, session);
  jest
    .mocked(getAuth)
    .mockReturnValue({ currentUser: null } as ReturnType<typeof getAuth>);
  jest.mocked(validateTokneService).mockResolvedValue(true);
});

afterEach(() => {
  sessionStorage.removeItem(TOKEN_ID);
});

it("[OK] filters and sorts live orders and preserves ticket and action availability", async () => {
  const unsubscribe = jest.fn();
  jest.mocked(onValue).mockReturnValue(unsubscribe);
  const view = renderPage();
  expect(screen.getByText("Cargando órdenes…")).toBeVisible();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  expect(signInAnonymously).toHaveBeenCalledTimes(1);
  expect(ref).toHaveBeenCalledWith(
    expect.anything(),
    expect.stringContaining(RT_ORDER_TABLE_NAME),
  );

  emit({ sent, canceled, closed, ready });
  const openList = within(
    screen.getByRole("region", { name: "Órdenes abiertas" }),
  );
  expect(
    openList
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent),
  ).toEqual(["Mesa 1", "Mesa 2"]);
  expect(card("Mesa 2").getByText("$32.00")).toBeVisible();
  expect(card("Mesa 2").getByRole("link", { name: "Ticket" })).toHaveAttribute(
    "href",
    "/admin/orders/sent/print",
  );
  expect(
    card("Mesa 2").getByRole("button", { name: "Cancelar orden" }),
  ).toBeEnabled();
  expect(
    card("Mesa 1").getByRole("button", { name: "Cancelar orden" }),
  ).toBeEnabled();
  expect(
    card("Mesa 1").queryByRole("button", { name: "Finalizar" }),
  ).toBeNull();
  emit({ sent: { ...sent, payment }, canceled, closed, ready: paidReady });
  expect(
    card("Mesa 2").queryByRole("button", { name: "Finalizar" }),
  ).toBeNull();
  expect(
    card("Mesa 1").getByRole("button", { name: "Finalizar" }),
  ).toBeEnabled();

  const closedFilter = screen.getByRole("button", { name: /Cerradas/ });
  fireEvent.click(closedFilter);
  expect(closedFilter).toHaveAttribute("aria-pressed", "true");
  expect(
    card(/Para llevar/).getByRole("link", { name: "Ticket" }),
  ).toHaveAttribute("href", "/admin/orders/closed/print");
  expect(
    card(/Para llevar/).queryByRole("button", { name: "Finalizar" }),
  ).toBeNull();
  expect(
    card("Mesa 4").queryByRole("button", { name: "Cancelar orden" }),
  ).toBeNull();
  emit(null);
  expect(screen.getByText("No hay órdenes cerradas para hoy.")).toBeVisible();
  view.unmount();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it("[OK] confirms closing and cancellation before updating the appropriate order", async () => {
  jest.mocked(updateOrderService).mockResolvedValue(true);
  renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  emit({ sent, ready: paidReady });

  fireEvent.click(
    card("Mesa 2").getByRole("button", { name: "Cancelar orden" }),
  );
  const cancel = within(
    screen.getByRole("dialog", { name: /deseas cancelar la orden/ }),
  );
  fireEvent.click(cancel.getByRole("button", { name: "Volver" }));
  expect(updateOrderService).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  fireEvent.click(
    card("Mesa 2").getByRole("button", { name: "Cancelar orden" }),
  );
  fireEvent.click(
    within(
      screen.getByRole("dialog", { name: /deseas cancelar la orden/ }),
    ).getByRole("button", { name: "Confirmar cancelación" }),
  );
  await waitFor(() =>
    expect(updateOrderService).toHaveBeenCalledWith(
      session,
      sent.uuid,
      StatusEnum.CANCELED,
    ),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  fireEvent.click(card("Mesa 1").getByRole("button", { name: "Finalizar" }));
  fireEvent.click(
    within(
      screen.getByRole("dialog", { name: /deseas finalizar la orden/ }),
    ).getByRole("button", { name: "Finalizar orden" }),
  );
  await waitFor(() =>
    expect(updateOrderService).toHaveBeenCalledWith(
      session,
      ready.uuid,
      StatusEnum.CLOSED,
    ),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  emit({
    sent: { ...sent, status: StatusEnum.CANCELED },
    ready: { ...ready, status: StatusEnum.CLOSED },
  });
  expect(screen.getByText("No hay órdenes abiertas para hoy.")).toBeVisible();
});

it("[ERROR] retries a failed subscription and keeps a failed action available for retry", async () => {
  jest
    .mocked(updateOrderService)
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  const fail = jest.mocked(onValue).mock.calls[0][2];
  act(() => fail(new Error("offline")));
  expect(screen.getByRole("alert")).toHaveTextContent(
    "No se pudieron cargar las órdenes.",
  );
  fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(2));
  emit({ ready: paidReady }, 1);

  fireEvent.click(card("Mesa 1").getByRole("button", { name: "Finalizar" }));
  const dialog = within(
    screen.getByRole("dialog", { name: /deseas finalizar la orden/ }),
  );
  fireEvent.click(dialog.getByRole("button", { name: "Finalizar orden" }));
  expect(await dialog.findByRole("alert")).toHaveTextContent(
    "No se pudo actualizar la orden.",
  );
  fireEvent.click(dialog.getByRole("button", { name: "Finalizar orden" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(updateOrderService).toHaveBeenCalledTimes(2);
});

it("[ERROR] blocks a pending confirmation when the live order loses its payment", async () => {
  renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  emit({ ready: paidReady });
  fireEvent.click(card("Mesa 1").getByRole("button", { name: "Finalizar" }));
  emit({ ready });
  const confirm = within(
    screen.getByRole("dialog", { name: /deseas finalizar la orden/ }),
  ).getByRole("button", { name: "Finalizar orden" });
  expect(confirm).toBeDisabled();
  fireEvent.click(confirm);
  expect(updateOrderService).not.toHaveBeenCalled();
});

it("[OK] labels closed unpaid orders as canceled", async () => {
  renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  emit({ sent, ready, canceled, closed });
  fireEvent.click(screen.getByRole("button", { name: /Cerradas/ }));
  expect(card(/Para llevar/).getByText("Cancelada")).toBeVisible();
  expect(
    card(/Para llevar/).getByRole("link", { name: "Ticket" }),
  ).toBeVisible();

  emit({ canceled, closed: { ...closed, payment } });
  expect(card(/Para llevar/).getByText("Cancelada")).toBeVisible();
});

it("[OK] lists each registered payment method beneath a closed order status", async () => {
  renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  emit({
    mixed: {
      ...closed,
      payment: { tdc: 100, tdd: 0, mdd: 35, efective: 20, vales: 15 },
    },
    legacy: {
      ...closed,
      uuid: "legacy",
      tableNumber: 5,
      paymentType: "TARJETA DE DEBITO",
    },
  });
  fireEvent.click(screen.getByRole("button", { name: /Cerradas/ }));
  expect(
    card(/Para llevar/).getByText(
      "Efectivo · Tarjeta de crédito · Tarjeta de débito · Vales",
    ),
  ).toBeVisible();
  expect(card("Mesa 5").getByText("Tarjeta de débito")).toBeVisible();
});

it("[OK] shows the order summary in both confirmation dialogs", async () => {
  renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  const takeout = {
    ...sent,
    name: "Cliente",
    tableNumber: DEFAULT_TABLE_LLEVAR,
  };
  emit({
    sent: takeout,
    ready: { ...paidReady, diners: 2, payment: { total: 38 } },
  });

  fireEvent.click(
    card(/Para llevar/).getByRole("button", { name: "Cancelar orden" }),
  );
  const cancel = within(
    screen.getByRole("dialog", {
      name: "¿Estás seguro de que deseas cancelar la orden para llevar?",
    }),
  );
  expect(cancel.getByText("Comensales").nextElementSibling).toHaveTextContent(
    "Sin registrar",
  );
  expect(
    cancel.getByText("Número de platillos").nextElementSibling,
  ).toHaveTextContent("1");
  expect(cancel.getByText("Monto").nextElementSibling).toHaveTextContent(
    "$32.00",
  );
  fireEvent.click(cancel.getByRole("button", { name: "Volver" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(updateOrderService).not.toHaveBeenCalled();
  fireEvent.click(card("Mesa 1").getByRole("button", { name: "Finalizar" }));
  const finish = within(
    screen.getByRole("dialog", {
      name: "¿Estás seguro de que deseas finalizar la orden de la mesa 1?",
    }),
  );
  expect(finish.getByText("Comensales").nextElementSibling).toHaveTextContent(
    "2",
  );
  expect(
    finish.getByText("Número de platillos").nextElementSibling,
  ).toHaveTextContent("1");
  expect(finish.getByText("Monto").nextElementSibling).toHaveTextContent(
    "$38.00",
  );
});
