import { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";
import { HttpMethodsEnum } from "@/enums/http.enum";
import { listConfiguration, updateConfiguration } from "./controller/config";
import { SEED_OF_JWT } from "../auth/controller/users";
import { TConifg } from "@/types/configuration.types";

const maxLogoDataUrlLength = 820_000;
const logoDataUrlPattern =
  /^data:image\/(?:png|jpeg|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;

const isValidLogo = (logo?: string) => {
  if (!logo) return true;
  if (logo.startsWith("data:")) {
    return logo.length <= maxLogoDataUrlLength && logoDataUrlPattern.test(logo);
  }
  // Keep accepting HTTPS URLs saved by earlier versions of the configuration UI.
  return logo.startsWith("https://") && logo.length <= 2048;
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const method = req.method;
  const header = req.headers;
  const authorization = header["authorization"] || header["www-authenticate"];
  const token = authorization?.replace(/^Bearer\s+/, "");
  if (token) {
    jwt.verify(token, SEED_OF_JWT, async (err) => {
      if (err) {
        res.status(403).send({ message: "Sin autorizacion" });
      } else {
        switch (method) {
          case HttpMethodsEnum.GET:
            const { error, message, data } = await listConfiguration();
            if (error) {
              res
                .status(401)
                .send({ message: "No hubo resultado en la petición" });
            } else {
              res.status(200).send({ message, data });
            }
            break;
          case HttpMethodsEnum.PUT:
            const body: TConifg = req.body;
            if (!isValidLogo(body.logo)) {
              res.status(400).send({
                error: true,
                message: "El logo debe ser PNG, JPG o SVG y no superar 600 KB.",
              });
              break;
            }
            const { error: errorUpdate, message: messageUpdate } =
              await updateConfiguration(body);
            if (!errorUpdate) {
              res
                .status(200)
                .send({ error: errorUpdate, message: messageUpdate });
            } else {
              res
                .status(500)
                .send({ error: errorUpdate, message: messageUpdate });
            }
            break;
          default:
            res
              .status(404)
              .send({ message: "No se encontro la ruta especificada" });
            break;
        }
      }
    });
  } else {
    res.status(403).send({ message: "Necesita un token para continuar" });
  }
};

export default handler;
