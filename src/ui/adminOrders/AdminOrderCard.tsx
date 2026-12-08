import OrderDishSummary from "@/components/orders/OrderDishSummary";
import {
  OrderStatus,
  orderTableLabel,
} from "@/components/orders/WaiterOrderLayout";
import { StatusEnum } from "@/enums/states.enum";
import { paymentMethods } from "@/mvvm/finance/constants";
import { updateOrderService } from "@/services/order";
import type { TResponseOrders } from "@/types/menu.types";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { currencyFormat } from "@/utils/formats";
import { canCancelOrder, canFinalizeOrder } from "@/utils/orderCompletionRules";
import { TOKEN_ID } from "@/utils/strings";
import {
  CheckCircleOutline,
  PrintOutlined,
  ReceiptLongOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import Link from "next/link";
import { useRef, useState } from "react";
import { orderPanel, primaryButton, secondaryButton } from "./constants";

function paymentLabels(order: TResponseOrders) {
  const payment = order.payment as
    | (NonNullable<TResponseOrders["payment"]> & { mdd?: number | string })
    | undefined;
  const labels = paymentMethods
    .filter(([field]) => {
      if (field === "tdd") {
        return Number(payment?.tdd) > 0 || Number(payment?.mdd) > 0;
      }
      return Number(payment?.[field]) > 0;
    })
    .map(([, label]) => label);

  if (labels.length > 0) return labels;

  const legacyMethod = order.paymentType?.toUpperCase();
  const legacyLabels: Record<string, string> = {
    EFECTIVO: "Efectivo",
    "TARJETA DE CREDITO": "Tarjeta de crédito",
    "TARJETA DE DEBITO": "Tarjeta de débito",
    VALES: "Vales",
  };
  return legacyMethod && legacyLabels[legacyMethod]
    ? [legacyLabels[legacyMethod]]
    : ["Cancelada"];
}

export function AdminOrderCard({ order }: { order: TResponseOrders }) {
  const [action, setAction] = useState<
    StatusEnum.CLOSED | StatusEnum.CANCELED
  >();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const canFinalize = canFinalizeOrder(order);
  const canCancel = canCancelOrder(order);
  const destination =
    order.tableNumber === DEFAULT_TABLE_LLEVAR
      ? "para llevar"
      : `de la mesa ${order.tableNumber}`;
  const cancel = action === StatusEnum.CANCELED;
  const canConfirm = cancel ? canCancel : canFinalize;
  const total = (order.dishesDescription ?? []).reduce(
    (sum, dish) => sum + dish.price * dish.number,
    0,
  );

  const registeredTotal = Number(order.payment?.total ?? total);
  const amount = Number.isFinite(registeredTotal) ? registeredTotal : total;

  async function confirm() {
    if (!action || pending.current || !canConfirm) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const token = sessionStorage.getItem(TOKEN_ID);
      if (!token || !(await updateOrderService(token, order.uuid, action))) {
        setError("No se pudo actualizar la orden. Vuelve a intentarlo.");
        return;
      }
      setAction(undefined);
    } catch {
      setError("No se pudo actualizar la orden. Vuelve a intentarlo.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <li className={`${orderPanel} flex flex-col gap-4`}>
      <div className='flex items-start gap-3'>
        <span
          className='grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-dark/10 text-blue-dark'
          aria-hidden='true'
        >
          <ReceiptLongOutlined fontSize='small' />
        </span>
        <div className='min-w-0 flex-1'>
          <h3 className='break-words font-semibold'>
            {orderTableLabel(order)}
          </h3>
          <p className='text-sm text-slate-600'>
            {order.dishes} {order.dishes === 1 ? "platillo" : "platillos"}
          </p>
        </div>
        <div className='flex shrink-0 flex-col items-end gap-1 text-right'>
          <OrderStatus status={order.status} />
          {order.status === StatusEnum.CLOSED && (
            <span className='max-w-40 text-xs font-medium text-slate-600'>
              {paymentLabels(order).join(" · ")}
            </span>
          )}
        </div>
      </div>
      <div className='overflow-x-auto'>
        <OrderDishSummary dishes={order.dishesDescription} />
      </div>
      <div className='mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3'>
        <span className='text-sm text-slate-600'>Total</span>
        <strong>{currencyFormat(total)}</strong>
      </div>
      <div className='flex flex-wrap gap-2'>
        <Link
          href={`/admin/orders/${encodeURIComponent(order.uuid)}/print`}
          className={secondaryButton}
        >
          <PrintOutlined fontSize='small' /> Ticket
        </Link>
        {canCancel && (
          <button
            type='button'
            className={`${secondaryButton} !text-rose-700`}
            onClick={() => {
              setError("");
              setAction(StatusEnum.CANCELED);
            }}
          >
            Cancelar orden
          </button>
        )}
        {canFinalize && (
          <button
            type='button'
            className={primaryButton}
            onClick={() => {
              setError("");
              setAction(StatusEnum.CLOSED);
            }}
          >
            <CheckCircleOutline fontSize='small' /> Finalizar
          </button>
        )}
      </div>
      <Dialog
        open={Boolean(action)}
        onClose={() => {
          if (!busy) setAction(undefined);
        }}
        aria-labelledby={`order-action-${order.uuid}`}
        fullWidth
        maxWidth='xs'
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle id={`order-action-${order.uuid}`}>
          {`¿Estás seguro de que deseas ${
            cancel ? "cancelar" : "finalizar"
          } la orden ${destination}?`}
        </DialogTitle>
        <DialogContent dividers>
          <dl className='space-y-2 text-sm'>
            <div className='flex items-center justify-between gap-3'>
              <dt className='text-slate-600'>Comensales</dt>
              <dd>{order.diners ?? "Sin registrar"}</dd>
            </div>
            <div className='flex items-center justify-between gap-3'>
              <dt className='text-slate-600'>Número de platillos</dt>
              <dd>{order.dishes}</dd>
            </div>
            <div className='flex items-center justify-between gap-3 border-t border-slate-200 pt-2'>
              <dt className='text-slate-600'>Monto</dt>
              <dd className='font-semibold tabular-nums'>
                {currencyFormat(amount)}
              </dd>
            </div>
          </dl>
          {error && (
            <Alert className='mt-3' severity='error'>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <button
            type='button'
            className={secondaryButton}
            disabled={busy}
            onClick={() => setAction(undefined)}
          >
            Volver
          </button>
          <button
            type='button'
            className={primaryButton}
            disabled={busy || !canConfirm}
            onClick={() => void confirm()}
          >
            {busy
              ? "Guardando…"
              : cancel
                ? "Confirmar cancelación"
                : "Finalizar orden"}
          </button>
        </DialogActions>
      </Dialog>
    </li>
  );
}
