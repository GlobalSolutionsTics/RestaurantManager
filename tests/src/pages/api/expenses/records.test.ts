import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";
import { getDocs, runTransaction } from "firebase/firestore";
import handler from "@/pages/api/expenses/v1";
import { SEED_OF_JWT } from "@/pages/api/auth/controller/users";

jest.mock("@firebase/config", () => ({ firestore: {} }));
jest.mock("firebase/firestore", () => ({
  collection: jest.fn(),
  doc: jest.fn(),
  getDocs: jest.fn(),
  runTransaction: jest.fn(),
}));

const id = "35c1dbc2-66c3-45e8-b217-d71c2b09a69e";
async function request(method: string, body?: object, role = "admin") {
  const result = { status: 0, body: undefined as unknown };
  const req = {
    method,
    body,
    headers: {
      authorization: `Bearer ${jwt.sign({ type: role }, SEED_OF_JWT)}`,
    },
  } as NextApiRequest;
  const res = {
    setHeader: jest.fn(),
    status: (status: number) => {
      result.status = status;
      return res;
    },
    json: (value: unknown) => {
      result.body = value;
    },
  } as unknown as NextApiResponse;
  await handler(req, res);
  return result;
}

it("[OK] creates, lists, updates and removes an expense document", async () => {
  let stored: object | undefined;
  jest.mocked(runTransaction).mockImplementation((_, update) => {
    const transaction = {
      get: async () => ({ exists: () => Boolean(stored), data: () => stored }),
      set: (reference: unknown, value: object) => {
        stored = value;
      },
      delete: () => {
        stored = undefined;
      },
    };
    return update(transaction as unknown as Parameters<typeof update>[0]);
  });
  jest.mocked(getDocs).mockImplementation(
    async () =>
      ({
        docs: stored ? [{ id, data: () => stored }] : [],
      }) as unknown as Awaited<ReturnType<typeof getDocs>>,
  );

  const fixed = {
    id,
    kind: "other",
    frequency: "yearly",
    date: "2026-11-30",
    cents: 20000,
    name: "Permit",
    description: "Renewal",
  };
  expect(await request("POST", fixed)).toEqual({
    status: 201,
    body: { data: fixed },
  });
  expect(await request("GET")).toEqual({
    status: 200,
    body: { data: [fixed] },
  });
  const updated = { ...fixed, cents: 21000, frequency: "monthly" };
  expect(await request("PUT", updated)).toEqual({
    status: 200,
    body: { data: updated },
  });
  expect(await request("DELETE", { id })).toEqual({
    status: 200,
    body: { data: { id } },
  });
  expect(await request("GET")).toEqual({ status: 200, body: { data: [] } });
  expect((await request("PUT", updated)).status).toBe(404);
});

it("[ERROR] rejects access by non-admin users", async () => {
  expect((await request("GET", undefined, "mesero")).status).toBe(403);
});
