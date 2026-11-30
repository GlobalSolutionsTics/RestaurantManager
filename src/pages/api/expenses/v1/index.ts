import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";
import { validate } from "uuid";
import { ADMIN } from "@/utils/users";
import { ExpenseAdapter } from "@/mvvm/expenses/expenseAdapter";
import { ExpenseController } from "@/mvvm/expenses/expenseController";
import { SEED_OF_JWT } from "../../auth/controller/users";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  const { method } = req;
  if (
    method !== "GET" &&
    method !== "POST" &&
    method !== "PUT" &&
    method !== "DELETE"
  ) {
    res.setHeader("Allow", "GET, POST, PUT, DELETE");
    return res.status(405).end();
  }
  try {
    const session = jwt.verify(
      req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "",
      SEED_OF_JWT,
    );
    if (typeof session === "string" || session.type !== ADMIN)
      return res
        .status(403)
        .json({ message: "Se requiere acceso de administrador." });
  } catch {
    return res.status(401).json({ message: "La sesión no es válida." });
  }
  try {
    const store = new ExpenseController();
    if (method === "GET")
      return res.status(200).json({ data: await store.list() });
    const id: unknown = req.body?.id;
    if (typeof id !== "string" || !validate(id))
      return res
        .status(400)
        .json({ message: "El identificador del gasto no es válido." });
    if (method === "DELETE") {
      await store.remove(id);
      return res.status(200).json({ data: { id } });
    }
    const input = ExpenseAdapter.parse(req.body);
    if (!input)
      return res.status(400).json({ message: "Revisa los datos del gasto." });
    const data = await store.save(id, input, method === "POST");
    if (!data)
      return res.status(404).json({ message: "El gasto ya no existe." });
    return res.status(method === "POST" ? 201 : 200).json({ data });
  } catch (error) {
    console.error("Error en gastos:", error);
    return res
      .status(500)
      .json({ message: "No se pudo completar la operación." });
  }
}
