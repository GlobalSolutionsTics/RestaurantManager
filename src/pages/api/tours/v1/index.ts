import type { NextApiRequest, NextApiResponse } from "next";
import { TourCookieAdapter } from "@/mvvm/tours/tourCookieAdapter";
import { TourCookieController } from "@/mvvm/tours/tourCookieController";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  const method = req.method;
  if (method !== "GET" && method !== "POST" && method !== "DELETE") {
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).end();
  }

  const { tour } = req.query;
  if (!TourCookieAdapter.allows(tour)) return res.status(400).end();
  if (method === "GET")
    return res.status(200).json({ completed: req.cookies[tour] === "1" });
  if (req.headers["content-type"] !== "application/json")
    return res.status(415).end();

  const secure =
    req.headers["x-forwarded-proto"] === "https" ||
    ("encrypted" in req.socket && req.socket.encrypted === true);
  res.setHeader(
    "Set-Cookie",
    TourCookieController.headers(tour, method === "POST", secure),
  );
  return res.status(204).end();
}
