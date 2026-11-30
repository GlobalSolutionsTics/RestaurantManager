import { HttpMethodsEnum } from "@/enums/http.enum";
import type { FinancialResponse } from "@/ui/financial/type";
import { URL_API_FINANCE } from "@/utils/urls";

export const getFinancialServices = async (
  token: string,
  init: string,
  end: string,
  signal: AbortSignal,
): Promise<FinancialResponse[]> => {
  const response = await fetch(URL_API_FINANCE, {
    method: HttpMethodsEnum.POST,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ init, end, includeExpenses: true }),
    signal,
  });
  if (!response.ok) throw new Error("No se pudo consultar el periodo");
  const { data } = await response.json();
  return data;
};
