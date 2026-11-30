/** @jest-environment node */

import { updateStatusOrder } from "@/pages/api/orders/controllers/updateOrder";
import { StatusEnum } from "@/enums/states.enum";
import { runTransaction } from "firebase/database";

jest.mock("@firebase/config", () => ({ firestore: {}, realtimeDB: {} }));
jest.mock("firebase/auth", () => ({
  getAuth: jest.fn(),
  signInAnonymously: jest.fn(),
}));
jest.mock("firebase/database", () => ({
  ref: jest.fn(),
  runTransaction: jest.fn(),
}));
jest.mock("firebase/firestore", () => ({}));

type Order = { uuid: string; status: StatusEnum; payment?: { total: number } };
const id = "order-id";
const payment = { total: 0 };

function transaction(order: Order, updated?: Order) {
  let stored: Order | null = order;
  jest.mocked(runTransaction).mockImplementation(async (_, apply) => {
    apply(null);
    const tentative = apply(stored);
    stored = (updated ? apply(updated) : tentative) as Order | null;
    return {
      committed: true,
      snapshot: { child: () => ({ val: () => stored?.uuid }) },
    } as unknown as Awaited<ReturnType<typeof runTransaction>>;
  });
  return () => stored;
}

it.each([
  { uuid: id, status: StatusEnum.ORDER_READY },
  { uuid: id, status: StatusEnum.SEND, payment },
  { uuid: id, status: StatusEnum.IN_PROGRESS, payment },
  { uuid: id, status: StatusEnum.CANCELED, payment },
])(
  "[ERROR] preserves data when the order cannot be finalized ($status)",
  async (order) => {
    const stored = transaction(order);
    expect(await updateStatusOrder(StatusEnum.CLOSED, id)).toMatchObject({
      error: true,
      conflict: true,
    });
    expect(stored()).toBe(order);
  },
);

it("[OK] closes a ready order with a recorded zero-total payment", async () => {
  const stored = transaction({
    uuid: id,
    status: StatusEnum.ORDER_READY,
    payment,
  });
  expect(await updateStatusOrder(StatusEnum.CLOSED, id)).toMatchObject({
    error: false,
  });
  expect(stored()).toEqual({ uuid: id, status: StatusEnum.CLOSED, payment });
});

it("[ERROR] uses the latest stored order after a transaction retry", async () => {
  const updated = { uuid: id, status: StatusEnum.ORDER_READY };
  const stored = transaction({ ...updated, payment }, updated);
  expect(await updateStatusOrder(StatusEnum.CLOSED, id)).toMatchObject({
    error: true,
    conflict: true,
  });
  expect(stored()).toBe(updated);
});

it("[OK] cancels a ready order without payment", async () => {
  const stored = transaction({ uuid: id, status: StatusEnum.ORDER_READY });
  expect(await updateStatusOrder(StatusEnum.CANCELED, id)).toMatchObject({
    error: false,
  });
  expect(stored()).toEqual({ uuid: id, status: StatusEnum.CANCELED });
});

it("[ERROR] a different terminal transition cannot replace a finalized order", async () => {
  const order = { uuid: id, status: StatusEnum.CLOSED, payment };
  const stored = transaction(order);
  expect(await updateStatusOrder(StatusEnum.CANCELED, id)).toMatchObject({
    error: true,
    conflict: true,
  });
  expect(stored()).toBe(order);
});
