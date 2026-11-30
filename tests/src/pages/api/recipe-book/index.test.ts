import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";
import { getDoc, runTransaction } from "firebase/firestore";
import handler from "@/pages/api/recipe-book/v1";
import { SEED_OF_JWT } from "@/pages/api/auth/controller/users";

jest.mock("@firebase/config", () => ({ firestore: {} }));
jest.mock("firebase/firestore", () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
  runTransaction: jest.fn(),
}));

const id = "35c1dbc2-66c3-45e8-b217-d71c2b09a69e";
const input = {
  id,
  name: "  Salsa  ",
  steps: [{ text: "  Cortar  ", format: "bold" }],
  ingredientIds: ["tomato", "tomato"],
};
const inventory = [
  { uuid: "tomato", name: "Tomate", measurement: "kg", isDeleted: false },
  { uuid: "onion", name: "Cebolla", measurement: "kg", isDeleted: true },
];

async function request(
  method: string,
  body?: unknown,
  role = "admin",
  query = {},
) {
  const req = {
    method,
    body,
    query,
    headers: {
      authorization: `Bearer ${jwt.sign({ type: role }, SEED_OF_JWT)}`,
    },
  } as NextApiRequest;
  const result = { status: 0, body: undefined as unknown };
  const res = {
    setHeader: jest.fn(),
    status: (status: number) => {
      result.status = status;
      return res;
    },
    json: (data: unknown) => {
      result.body = data;
    },
  } as unknown as NextApiResponse;
  await handler(req, res);
  return result;
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getDoc).mockResolvedValue({
    exists: () => true,
    data: () => ({ data: inventory }),
  } as unknown as Awaited<ReturnType<typeof getDoc>>);
});

it("[OK] lists only active inventory products and saves normalized recipe content", async () => {
  const tomato = { id: "tomato", name: "Tomate", measurement: "kg" };
  expect(
    await request("GET", undefined, "admin", { resource: "inventory" }),
  ).toEqual({
    status: 200,
    body: { data: [tomato] },
  });

  const transaction = {
    get: async () => ({ data: () => undefined }),
    set: jest.fn(),
  };
  jest
    .mocked(runTransaction)
    .mockImplementation((_, update) =>
      update(transaction as unknown as Parameters<typeof update>[0]),
    );
  const recipe = {
    id,
    name: "Salsa",
    steps: [{ text: "Cortar", format: "bold" }],
    ingredients: [tomato],
  };
  expect(await request("POST", input)).toEqual({
    status: 201,
    body: { data: recipe },
  });
  expect(transaction.set).toHaveBeenCalledWith(undefined, recipe);
});

it("[ERROR] rejects unsupported formatting, unavailable products and non-admin requests", async () => {
  expect(
    (
      await request("POST", {
        ...input,
        steps: [{ text: "Cortar", format: "html" }],
      })
    ).status,
  ).toBe(400);
  expect((await request("DELETE", { id }, "mesero")).status).toBe(403);
  expect(runTransaction).not.toHaveBeenCalled();

  const transaction = {
    get: async () => ({ data: () => undefined }),
    set: jest.fn(),
  };
  jest
    .mocked(runTransaction)
    .mockImplementation((_, update) =>
      update(transaction as unknown as Parameters<typeof update>[0]),
    );
  expect(
    (await request("POST", { ...input, ingredientIds: ["onion"] })).status,
  ).toBe(400);
  expect(transaction.set).not.toHaveBeenCalled();
});
