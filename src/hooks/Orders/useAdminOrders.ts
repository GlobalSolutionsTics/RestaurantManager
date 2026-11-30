import { StatusEnum } from "@/enums/states.enum";
import type { TResponseOrders } from "@/types/menu.types";
import { getActualDateDB } from "@/utils/formats";
import { realtimeDB } from "@firebase/config";
import { RT_ORDER_TABLE_NAME } from "@models/names";
import { getAuth, signInAnonymously } from "firebase/auth";
import { onValue, ref, type Unsubscribe } from "firebase/database";
import { useEffect, useState } from "react";

export function useAdminOrders(enabled: boolean) {
  const [orders, setOrders] = useState<
    (TResponseOrders & { orderId?: number })[]
  >([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let unsubscribe: Unsubscribe | undefined;
    const fail = () => {
      if (active) {
        setOrders([]);
        setState("error");
      }
    };

    async function subscribe() {
      const auth = getAuth();
      if (!auth.currentUser) await signInAnonymously(auth);
      if (!active) return;
      unsubscribe = onValue(
        ref(realtimeDB, `${RT_ORDER_TABLE_NAME}/${getActualDateDB().fullDate}`),
        (snapshot) => {
          if (!active) return;
          const data: Record<string, TResponseOrders & { orderId?: number }> =
            snapshot.val() ?? {};
          setOrders(
            Object.values(data).sort(
              (a, b) => (a.orderId ?? 0) - (b.orderId ?? 0),
            ),
          );
          setState("ready");
        },
        fail,
      );
    }

    void subscribe().catch(fail);
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [attempt, enabled]);

  const closed = orders.filter(
    ({ status }) =>
      status === StatusEnum.CLOSED || status === StatusEnum.CANCELED,
  );
  return {
    open: orders.filter(
      ({ status }) =>
        status !== StatusEnum.CLOSED && status !== StatusEnum.CANCELED,
    ),
    closed,
    state,
    retry: () => {
      setState("loading");
      setAttempt((current) => current + 1);
    },
  };
}
