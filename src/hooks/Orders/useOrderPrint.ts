import type { TResponseOrders } from "@/types/menu.types";
import type { TDirectory } from "@/types/directory.types";
import { getActualDateDB } from "@/utils/formats";
import { realtimeDB } from "@firebase/config";
import { RT_ORDER_TABLE_NAME } from "@models/names";
import { getAuth, signInAnonymously } from "firebase/auth";
import { onValue, ref, type Unsubscribe } from "firebase/database";
import { useEffect, useState } from "react";
import { listClientService } from "@/services/client";
import { TOKEN_ID } from "@/utils/strings";

export function useOrderPrint(id: string, enabled: boolean) {
  const [information, setInformation] = useState<
    (TResponseOrders & { creatAt: string }) | null
  >();
  const [orderError, setOrderError] = useState(false);
  const [orderAttempt, setOrderAttempt] = useState(0);
  const [clientList, setClientList] = useState<TDirectory[]>();
  const [clientError, setClientError] = useState(false);
  const [clientAttempt, setClientAttempt] = useState(0);

  useEffect(() => {
    if (!enabled || !id) return;
    let active = true;
    let unsubscribe: Unsubscribe | undefined;
    const fail = () => {
      if (active) {
        setInformation(undefined);
        setOrderError(true);
      }
    };

    async function subscribe() {
      const auth = getAuth();
      if (!auth.currentUser) await signInAnonymously(auth);
      if (!active) return;
      unsubscribe = onValue(
        ref(
          realtimeDB,
          `${RT_ORDER_TABLE_NAME}/${getActualDateDB().fullDate}/${id}`,
        ),
        (snapshot) => {
          if (active) setInformation(snapshot.val());
        },
        fail,
      );
    }

    void subscribe().catch(fail);
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [id, enabled, orderAttempt]);

  useEffect(() => {
    if (!enabled || !id) return;
    let active = true;
    async function load() {
      try {
        const clients = await listClientService(
          sessionStorage.getItem(TOKEN_ID) ?? "",
        );
        if (!active) return;
        if (Array.isArray(clients)) setClientList(clients);
        else setClientError(true);
      } catch {
        if (active) setClientError(true);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, enabled, clientAttempt]);

  return {
    total: (information?.dishesDescription ?? []).reduce(
      (sum, dish) => sum + dish.number * dish.price,
      0,
    ),
    information,
    orderError,
    clientList,
    clientError,
    retryOrder: () => {
      setOrderError(false);
      setInformation(undefined);
      setOrderAttempt((attempt) => attempt + 1);
    },
    retryClients: () => {
      setClientError(false);
      setClientAttempt((attempt) => attempt + 1);
    },
  };
}
