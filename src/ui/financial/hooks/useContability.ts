import { useCallback, useEffect, useRef, useState } from "react";
import { getFinancialServices } from "@/services/finance";
import { TOKEN_ID } from "@/utils/strings";
import dayjs from "@lib/dayjs";
import type { Dayjs } from "dayjs";
import type { FinancialResponse, Order } from "../type";

const today = () => dayjs().tz();

export const useContability = () => {
  const [listSelected, setListSelected] = useState<FinancialResponse[]>([]);
  const [orderToCheck, setOrderToCheck] = useState<Order>();
  const [initialDate, setInitialDate] = useState<Dayjs | null>(null);
  const [finishDate, setFinishDate] = useState<Dayjs | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const activeRequest = useRef<AbortController>();
  const datesValid =
    (initialDate?.isValid() ?? true) &&
    (finishDate?.isValid() ?? true) &&
    !(initialDate && finishDate && initialDate.isAfter(finishDate, "day"));
  const noDates = initialDate === null && finishDate === null;

  const loadPeriod = useCallback(async (init: Dayjs, end: Dayjs) => {
    activeRequest.current?.abort();
    const token = sessionStorage.getItem(TOKEN_ID);
    if (!token) return;

    const request = new AbortController();
    activeRequest.current = request;
    setOrderToCheck(undefined);
    setListSelected([]);
    setError("");
    setLoading(true);

    try {
      const data = await getFinancialServices(
        token,
        init.format("YYYY/MM/DD"),
        end.format("YYYY/MM/DD"),
        request.signal,
      );
      if (!request.signal.aborted) setListSelected(data);
    } catch {
      if (!request.signal.aborted) setError("No se pudo consultar el periodo.");
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (noDates) {
      const date = today();
      void loadPeriod(date, date);
    }
  }, [loadPeriod, noDates]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  const search = () => {
    if (!datesValid) return;
    const date = initialDate ?? finishDate ?? today();
    void loadPeriod(date, finishDate ?? date);
  };

  return {
    listSelected,
    orderToCheck,
    setOrderToCheck,
    initialDate,
    setInitialDate,
    finishDate,
    setFinishDate,
    datesValid,
    loading,
    error,
    search,
  };
};
