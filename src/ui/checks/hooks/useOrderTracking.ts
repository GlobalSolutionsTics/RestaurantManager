import type { TOrder } from "@/pages/api/types/Order/order.type";
import { getActualDateDB } from "@/utils/formats";
import { groupOrderDishes } from "@/utils/groupOrderDishes";
import { realtimeDB } from "@firebase/config";
import { RT_ORDER_TABLE_NAME } from "@models/names";
import { getAuth, signInAnonymously } from "firebase/auth";
import { onValue, ref, type Unsubscribe } from "firebase/database";
import { useEffect, useState } from "react";

export function useOrderTracking(id: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    id: string;
    attempt: number;
    order: TOrder | null;
    error: boolean;
  }>();

  const validId = !!id && !/[.#$\[\]/\u0000-\u001f\u007f]/.test(id);

  useEffect(() => {
    if (!validId) return;

    let active = true;
    let unsubscribe: Unsubscribe | undefined;
    const fail = () => {
      if (active) setResult({ id, attempt, order: null, error: true });
    };

    async function subscribe() {
      const auth = getAuth();
      if (!auth.currentUser) await signInAnonymously(auth);
      if (!active) return;

      const { fullDate } = getActualDateDB();
      unsubscribe = onValue(
        ref(realtimeDB, `${RT_ORDER_TABLE_NAME}/${fullDate}/${id}`),
        (snapshot) => {
          if (!active) return;
          const order: TOrder | null = snapshot.val();
          setResult({ id, attempt, order, error: false });
        },
        fail,
      );
    }

    void subscribe().catch(fail);
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [id, attempt, validId]);

  const current =
    result?.id === id && result.attempt === attempt ? result : undefined;
  const order = current?.order;
  // Realtime Database can represent a sparse list as an object.
  const dishes = groupOrderDishes(
    Object.values(order?.dishesDescription ?? {}).filter(
      (dish) => dish && Number(dish.number) > 0,
    ),
  );

  return {
    order,
    dishes,
    total: dishes.reduce((sum, dish) => sum + dish.number * dish.price, 0),
    loading: validId && !current,
    error: current?.error ?? false,
    retry: () => setAttempt((previous) => previous + 1),
  };
}
