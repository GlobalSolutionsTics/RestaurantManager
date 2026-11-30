import jwt from "jsonwebtoken";
import { ADMIN } from "@/utils/users";
import { SEED_OF_JWT } from "../auth/controller/users";
import { ExpenseAdapter } from "@/mvvm/expenses/expenseAdapter";
import { ExpenseController } from "@/mvvm/expenses/expenseController";
import type { NextApiRequest, NextApiResponse } from "next";
import { getOrdersByDate } from "@/mvvm/finance/financeController";
import { generateDates, parseReportDate } from "@/mvvm/finance/financeAdapter";

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).send({ error: true });
  }

  const start = parseReportDate(body?.init);
  const end = parseReportDate(body?.end);
  if (!start || !end || start.isAfter(end)) {
    return res.status(400).send({ error: true });
  }

  const includeExpenses = body.includeExpenses === true;
  if (includeExpenses) {
    res.setHeader("Cache-Control", "no-store");
    try {
      const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
      const session = jwt.verify(token ?? "", SEED_OF_JWT);
      if (typeof session === "string" || session.type !== ADMIN) {
        return res.status(403).send({ error: true });
      }
    } catch {
      return res.status(401).send({ error: true });
    }
  }
  try {
    const [orders, expenses] = await Promise.all([
      getOrdersByDate(generateDates(start, end)),
      includeExpenses
        ? new ExpenseController().list(end.format("YYYY-MM-DD"))
        : Promise.resolve([]),
    ]);
    const data = includeExpenses
      ? orders.map((bucket) => ({
          ...bucket,
          expenses: ExpenseAdapter.onDate(expenses, bucket.date),
        }))
      : orders;
    return res.status(200).send({ data, error: false });
  } catch (error) {
    console.error("Error al consultar contabilidad", error);
    return res.status(500).send({ error: true });
  }
};

export default handler;
