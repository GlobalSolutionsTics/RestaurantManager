import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";
import { validate as isUuid } from "uuid";
import { ADMIN } from "@/utils/users";
import { RecipeBookAdapter } from "@/mvvm/recipe-book/recipeBookAdapter";
import { RecipeBookController } from "@/mvvm/recipe-book/recipeBookController";
import { SEED_OF_JWT } from "../../auth/controller/users";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  const method = req.method;
  if (
    method !== "GET" &&
    method !== "POST" &&
    method !== "PUT" &&
    method !== "DELETE"
  ) {
    res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
    return res.status(405).json({ message: "Método no permitido." });
  }

  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const session = jwt.verify(token ?? "", SEED_OF_JWT);
    if (typeof session === "string" || session.type !== ADMIN) {
      return res
        .status(403)
        .json({ message: "Se requiere acceso de administrador." });
    }
  } catch {
    return res.status(401).json({ message: "La sesión no es válida." });
  }

  try {
    const controller = new RecipeBookController();
    if (method === "GET") {
      if (req.query.resource === "inventory") {
        return res.status(200).json({ data: await controller.inventory() });
      }
      return res.status(200).json({ data: await controller.list() });
    }
    if (method === "DELETE") {
      const id: unknown = req.body?.id;
      if (typeof id !== "string" || !isUuid(id)) {
        return res
          .status(400)
          .json({ message: "El ID de la receta no es válido." });
      }
      await controller.remove(id);
      return res.status(200).json({ data: { id } });
    }
    const input = RecipeBookAdapter.parse(req.body);
    if (!input) {
      return res.status(400).json({
        message:
          "Escribe un nombre, completa los pasos y selecciona al menos un producto.",
      });
    }
    const { status, ...body } = await controller.save(input, method === "POST");
    return res.status(status).json(body);
  } catch (error) {
    console.error("Error en el recetario:", error);
    return res
      .status(500)
      .json({ message: "No se pudo completar la operación del recetario." });
  }
}
