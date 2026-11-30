import type { NextApiRequest, NextApiResponse } from "next";
import handler from "@/pages/api/tours/v1";

export function mockTourCookieFetch({ rejectCookies = false } = {}) {
  const originalFetch = global.fetch;
  const mock = jest.fn(
    async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      const url = new URL(String(input), window.location.origin);
      if (url.pathname !== "/api/tours/v1") {
        return originalFetch(input, init);
      }

      const cookies = Object.fromEntries(
        document.cookie
          .split("; ")
          .filter(Boolean)
          .map((cookie) => cookie.split("=")),
      );
      let status = 200;
      let body: unknown;
      const request = {
        method: init?.method,
        query: { tour: url.searchParams.get("tour") },
        headers: init?.headers ?? {},
        socket: {},
        cookies,
      } as unknown as NextApiRequest;
      const response = {
        setHeader: (name: string, values: string[]) => {
          if (name === "Set-Cookie" && !rejectCookies) {
            for (const cookie of values)
              document.cookie = cookie.replace("; HttpOnly", "");
          }
        },
        status: (code: number) => {
          status = code;
          return response;
        },
        json: (value: unknown) => {
          body = value;
        },
        end: () => {},
      } as unknown as NextApiResponse;
      handler(request, response);
      return {
        ok: status >= 200 && status < 300,
        json: async () => body,
      } as Response;
    },
  );
  global.fetch = mock as typeof fetch;
  return () => {
    global.fetch = originalFetch;
  };
}
