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

  try {
    const data = await getOrdersByDate(generateDates(start, end));
    return res.status(200).send({ data, error: false });
  } catch (error) {
    console.error("Error al consultar contabilidad", error);
    return res.status(500).send({ error: true });
  }
};

export default handler;
