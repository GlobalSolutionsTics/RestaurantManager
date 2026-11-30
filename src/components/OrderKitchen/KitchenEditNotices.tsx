import type { TResponseOrders } from "@/types/menu.types";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { Button, Dialog, DialogActions, DialogTitle } from "@mui/material";
import { useState } from "react";

export function KitchenEditNotices({
  orders,
  kitchen,
}: {
  orders: TResponseOrders[];
  kitchen: string;
}) {
  const [acknowledged, setAcknowledged] = useState<string[]>([]);
  const prefix = `kitchen-order-edits:${kitchen}:`;
  const pending = orders.flatMap((order) =>
    Object.entries(order.kitchenEditNotices ?? {})
      .filter(([id, notice]) => {
        if (!notice.kitchens.includes(kitchen) && !notice.kitchens.includes(""))
          return false;
        if (acknowledged.includes(id)) return false;
        try {
          return localStorage.getItem(prefix + id) !== "1";
        } catch {
          return true;
        }
      })
      .map(([id]) => ({ id, table: order.tableNumber })),
  )[0];
  if (!pending) return null;

  return (
    <Dialog open aria-labelledby='kitchen-edited-dish'>
      <DialogTitle id='kitchen-edited-dish'>
        Tu platillo{" "}
        {pending.table === DEFAULT_TABLE_LLEVAR
          ? "para llevar"
          : `de la mesa ${pending.table}`}{" "}
        fue editado, revisalo por favor
      </DialogTitle>
      <DialogActions>
        <Button
          autoFocus
          onClick={() => {
            try {
              localStorage.setItem(prefix + pending.id, "1");
            } catch {
              // Acknowledgment still applies to the current screen.
            }
            setAcknowledged((current) => [...current, pending.id]);
          }}
        >
          Aceptar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
