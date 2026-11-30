import CheckPage from "@/pages/checks/[id]";
import { StatusEnum } from "@/enums/states.enum";
import type { TOrder } from "@/pages/api/types/Order/order.type";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { getActualDateDB } from "@/utils/formats";
import { RT_ORDER_TABLE_NAME } from "@models/names";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { getAuth, signInAnonymously } from "firebase/auth";
import { onValue, ref, type DataSnapshot } from "firebase/database";
import { useRouter } from "next/router";

jest.mock("@firebase/config", () => ({ realtimeDB: {} }));
jest.mock("firebase/auth", () => ({
  getAuth: jest.fn(),
  signInAnonymously: jest.fn(),
}));
jest.mock("firebase/database", () => ({ onValue: jest.fn(), ref: jest.fn() }));
jest.mock("next/router", () => ({ useRouter: jest.fn() }));

const unit = {
  name: "Pescado",
  uuid: "dish-id",
  number: 1,
  price: 120,
  type: "Especiales",
  isUniquePrice: true,
};
const order: TOrder = {
  uuid: "order-a",
  version: 2,
  name: "Private customer name",
  notes: "Private kitchen instructions",
  tableNumber: DEFAULT_TABLE_LLEVAR,
  orderId: 12,
  diners: 2,
  dishes: 3,
  waiter: "private-waiter",
  status: StatusEnum.SEND,
  dishesDescription: [unit, { ...unit, price: 150 }, unit],
};

function route(id: string) {
  jest.mocked(useRouter).mockReturnValue({
    isReady: true,
    query: { id },
  } as unknown as ReturnType<typeof useRouter>);
}

function emit(value: unknown, subscription = 0) {
  const receive = jest.mocked(onValue).mock.calls[subscription][1];
  act(() => receive({ val: () => value } as DataSnapshot));
}

beforeEach(() => {
  jest.resetAllMocks();
  route(order.uuid);
  jest
    .mocked(getAuth)
    .mockReturnValue({ currentUser: null } as ReturnType<typeof getAuth>);
  jest
    .mocked(signInAnonymously)
    .mockResolvedValue({} as Awaited<ReturnType<typeof signInAnonymously>>);
});

it("[OK] presents a version 2 order and updates progress and totals from the live snapshot", async () => {
  const unsubscribe = jest.fn();
  jest.mocked(onValue).mockReturnValue(unsubscribe);
  const { unmount } = render(<CheckPage />);
  expect(screen.getByText("Cargando orden…")).toBeTruthy();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  expect(signInAnonymously).toHaveBeenCalledTimes(1);
  expect(ref).toHaveBeenCalledWith(
    expect.anything(),
    `${RT_ORDER_TABLE_NAME}/${getActualDateDB().fullDate}/${order.uuid}`,
  );

  emit(order);
  expect(screen.getByRole("heading", { name: "Orden #12" })).toBeTruthy();
  expect(screen.getByText("Para llevar")).toBeTruthy();
  expect(screen.getByText("2 × $120.00")).toBeTruthy();
  expect(screen.getByText("1 × $150.00")).toBeTruthy();
  expect(screen.getByText("$390.00")).toBeTruthy();
  expect(screen.queryByText(/Private customer|Private kitchen/)).toBeNull();

  emit({
    ...order,
    status: StatusEnum.IN_PROGRESS,
    dishesDescription: { 2: unit, 5: null },
  });
  expect(screen.getByText("Estamos preparando tu orden.")).toBeTruthy();
  expect(
    screen.getByText("En preparación", { selector: "[aria-current=step]" }),
  ).toBeTruthy();
  expect(screen.getAllByText("$120.00")).toHaveLength(2);

  emit({ ...order, status: StatusEnum.ORDER_READY });
  expect(
    screen.getByText("Tu orden está lista. ¡Que la disfrutes!"),
  ).toBeTruthy();
  emit({ ...order, status: StatusEnum.CANCELED });
  expect(screen.getByText("Tu orden se ha cancelado.")).toBeTruthy();
  expect(screen.queryByRole("list", { name: "Etapas de la orden" })).toBeNull();
  unmount();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it("[ERROR] retries a failed subscription and never shows the previous order for a different QR", async () => {
  const unsubscribe = jest.fn();
  jest.mocked(onValue).mockReturnValue(unsubscribe);
  jest.mocked(signInAnonymously).mockRejectedValueOnce(new Error("offline"));
  const { rerender } = render(<CheckPage />);
  await screen.findByRole("alert");

  fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  emit(order);
  expect(screen.getByText("Orden #12")).toBeTruthy();

  route("order-b");
  rerender(<CheckPage />);
  expect(screen.queryByText("Orden #12")).toBeNull();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(2));
  expect(unsubscribe).toHaveBeenCalledTimes(1);
  emit(order);
  expect(screen.queryByText("Orden #12")).toBeNull();
  emit(null, 1);
  expect(screen.getByText("No encontramos esta orden.")).toBeTruthy();

  emit({ status: StatusEnum.CLOSED, tableNumber: 3 }, 1);
  expect(screen.getByText("Mi orden")).toBeTruthy();
  expect(screen.getByText("Tu orden se ha cerrado.")).toBeTruthy();
  expect(screen.getByText("La orden no tiene platillos.")).toBeTruthy();
});
