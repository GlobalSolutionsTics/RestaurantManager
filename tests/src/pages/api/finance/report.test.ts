import jwt from "jsonwebtoken";
import { getDocs } from "firebase/firestore";
import { SEED_OF_JWT } from "@/pages/api/auth/controller/users";
import type { NextApiRequest, NextApiResponse } from "next";
import { signInAnonymously } from "firebase/auth";
import { get } from "firebase/database";
import handler from "@/pages/api/finance";
import { StatusEnum } from "@/enums/states.enum";
import type { StoredFinancialOrders } from "@/mvvm/finance/domain";

jest.mock("@firebase/config", () => ({ realtimeDB: {}, firestore: {} }));
jest.mock("firebase/firestore", () => ({
  collection: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  getDocs: jest.fn(),
}));
jest.mock("firebase/auth", () => ({
  getAuth: () => ({ currentUser: null }),
  signInAnonymously: jest.fn(async () => ({})),
}));
jest.mock("firebase/database", () => ({
  ref: (_db: unknown, path: string) => path,
  get: jest.fn(),
}));

const closedOrder = {
  uuid: "mixed-order",
  waiter: "waiter",
  tableNumber: 2,
  status: StatusEnum.CLOSED,
  creatAt: "Mon Nov 23 2026 20:33:42 GMT-0600 (Central Standard Time)",
};
const payment = {
  subtotal: 544,
  total: 598,
  total_payed: 637,
  efective: "310",
  tdc: 327,
  tdd: 0,
  vales: 0,
  cortesia: 0,
  discount: 0,
  cambio: 39,
  propina: 54,
  version: 2,
  isIncomplete: false,
};

const mockRead = (dates: Record<string, StoredFinancialOrders>) => {
  (get as jest.Mock).mockImplementation(async (path: string) => ({
    val: () => dates[path.replace("ORDERS_IN_REALTIME/", "")] ?? null,
  }));
};

const request = async (
  init = "2026/11/23",
  end = init,
  extra = {},
  role?: string,
) => {
  const send = jest.fn();
  const status = jest.fn(() => ({ send }));
  await handler(
    {
      body: { init, end, ...extra },
      headers: role
        ? { authorization: `Bearer ${jwt.sign({ type: role }, SEED_OF_JWT)}` }
        : {},
    } as NextApiRequest,
    { status, setHeader: jest.fn() } as unknown as NextApiResponse,
  );
  return { status, send };
};

beforeEach(() => jest.clearAllMocks());

it("normalizes mixed v2 payments and calculates unversioned sales once", async () => {
  mockRead({
    "2026/11/23": {
      mixed: {
        ...closedOrder,
        payment: { ...payment, version: undefined },
        version: 2,
        diners: 2,
        dinersDivisionTotal: {
          2: {
            diner: 2,
            dishes: [{ name: "Tacos", number: 2, price: 100 }],
            total: 200,
          },
          1: {
            diner: 1,
            dishes: { 3: { name: "Sopa", number: 1, price: 344 } },
            total: 344,
          },
        },
        propine: 200,
        discount: 100,
      },
      legacy: {
        ...closedOrder,
        uuid: "legacy",
        payment,
        dishesDescription: { 1: { name: "Tacos", number: "2", price: 100 } },
        discount: "15",
        propine: 25,
      },
      courtesy: {
        ...closedOrder,
        uuid: "courtesy",
        version: 3,
        payment: {
          ...payment,
          subtotal: 50,
          total: 0,
          total_payed: 0,
          cambio: 0,
          efective: 0,
          tdc: 0,
          propina: 0,
          cortesia: 50,
        },
      },
    },
  });
  const { status, send } = await request();
  expect(status).toHaveBeenCalledWith(200);
  const [mixed, legacy, courtesy] = send.mock.calls[0][0].data[0].data;
  expect(mixed).toMatchObject({
    createAtHour: "20",
    createAtDay: 1,
    dishesDescription: [],
  });
  expect(mixed.diners).toBe(2);
  expect(mixed.dinersDivisionTotal).toMatchObject([
    { diner: 1, dishes: [{ name: "Sopa", number: 1 }], total: 344 },
    { diner: 2, dishes: [{ name: "Tacos", number: 2 }], total: 200 },
  ]);
  expect(legacy).toMatchObject({ diners: null, dinersDivisionTotal: [] });
  expect(mixed.payment).toEqual({
    subtotal: 544,
    total: 598,
    received: 637,
    change: 39,
    discount: 0,
    propina: 54,
    cortesia: 0,
    methods: [
      { label: "Efectivo", amount: 310 },
      { label: "Tarjeta de crédito", amount: 327 },
    ],
  });
  expect(legacy.payment).toMatchObject({
    subtotal: 200,
    total: 210,
    propina: 25,
    discount: 15,
  });
  expect(legacy.dishesDescription[0].number).toBe(2);
  expect(courtesy.payment).toMatchObject({
    subtotal: 50,
    total: 0,
    cortesia: 50,
  });
});

it("counts only the latest copy per UUID and keeps unpaid v2 orders out of sales", async () => {
  mockRead({
    "2026/11/23": {
      duplicate: { ...closedOrder, version: 2, payment },
      canceled: { ...closedOrder, uuid: "canceled", version: 2, payment },
    },
    "2026/11/24": {
      duplicate: {
        ...closedOrder,
        version: 2,
        payment,
        updateAt: "2026-11-24T03:00:00Z",
      },
      canceled: {
        ...closedOrder,
        uuid: "canceled",
        status: StatusEnum.CANCELED,
        updateAt: "2026-11-24T03:00:00Z",
      },
      pending: {
        ...closedOrder,
        uuid: "pending",
        paymentType: "EFECTIVO",
        version: 2,
        dishesDescription: [{ name: "Tacos", price: 50, number: 2 }],
      },
      incomplete: {
        ...closedOrder,
        uuid: "incomplete",
        version: 2,
        payment: { ...payment, isIncomplete: true },
      },
    },
  });
  const { send } = await request("2026/11/23", "2026/11/24");
  const data = send.mock.calls[0][0].data;
  expect(data[0].data).toEqual([]);
  expect(data[1].data.map(({ uuid }: { uuid: string }) => uuid)).toEqual([
    "mixed-order",
    "pending",
    "incomplete",
  ]);
  expect(
    data[1].data.map(
      ({ payment }: { payment: { total: number } | null }) => payment?.total,
    ),
  ).toEqual([598, undefined, undefined]);
});

it("handles parallel reports independently and shares the pending Firebase sign-in", async () => {
  mockRead({
    "2026/11/23": { mixed: { ...closedOrder, version: 2, payment } },
  });
  const [first, second] = await Promise.all([request(), request("2026/11/24")]);
  expect(signInAnonymously).toHaveBeenCalledTimes(1);
  expect(first.send.mock.calls[0][0].data[0].data).toHaveLength(1);
  expect(second.send.mock.calls[0][0].data[0].data).toEqual([]);
});

it("rejects invalid and reversed periods before querying Firebase", async () => {
  expect((await request("2026/02/30")).status).toHaveBeenCalledWith(400);
  expect(
    (await request("2026/11/24", "2026/11/23")).status,
  ).toHaveBeenCalledWith(400);
  expect(get).not.toHaveBeenCalled();
});

it("[ERROR] rejects a versioned payment without a valid total", async () => {
  mockRead({
    "2026/11/23": {
      mixed: { ...closedOrder, version: 2, payment: { ...payment, total: "" } },
    },
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect((await request()).status).toHaveBeenCalledWith(500);
  } finally {
    log.mockRestore();
  }
});

it("[OK] reports expenses on their scheduled dates only for administrators", async () => {
  mockRead({});
  jest.mocked(getDocs).mockResolvedValue({
    docs: [
      {
        id: "fixed",
        data: () => ({
          kind: "payroll",
          date: "2026-11-15",
          frequency: "biweekly",
          cents: 10000,
          name: "Worker",
        }),
      },
      {
        id: "variable",
        data: () => ({
          kind: "variable",
          date: "2026-11-29",
          cents: 500,
          name: "Gas",
        }),
      },
    ],
  } as unknown as Awaited<ReturnType<typeof getDocs>>);
  const denied = await request(
    "2026/11/29",
    "2026/11/30",
    { includeExpenses: true },
    "mesero",
  );
  expect(denied.status).toHaveBeenCalledWith(403);
  expect(getDocs).not.toHaveBeenCalled();
  const report = await request(
    "2026/11/29",
    "2026/11/30",
    { includeExpenses: true },
    "admin",
  );
  expect(report.status).toHaveBeenCalledWith(200);
  expect(report.send).toHaveBeenCalledWith({
    error: false,
    data: [
      {
        date: "2026/11/29",
        data: [],
        expenses: [
          { id: "variable", name: "Gas", kind: "variable", cents: 500 },
        ],
      },
      {
        date: "2026/11/30",
        data: [],
        expenses: [
          { id: "fixed", name: "Worker", kind: "fixed", cents: 10000 },
        ],
      },
    ],
  });
});
