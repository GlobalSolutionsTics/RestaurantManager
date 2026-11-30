import { PageHeader } from "@/components/PageHeader";
import { PaymentTicketComponent } from "@/components/PaymentTicketComponent";
import { PaymentForm } from "@/components/admin/paymentForm";
import { PaymentButtons } from "@/components/admin/paymentButtons";
import { orderTableLabel } from "@/components/orders/WaiterOrderLayout";
import { useWaiterName } from "@/components/waiter/useWaiterName";
import { useOrderPrint } from "@/hooks/Orders/useOrderPrint";
import { useOrderAdminActions } from "@/hooks/Orders/useOrderAdminActions";
import type { RootRedux } from "@/store/store";
import { orderPanel, secondaryButton } from "@/ui/adminOrders/constants";
import { ADMIN, CASHER } from "@/utils/users";
import { ArrowBack, ReceiptLongOutlined } from "@mui/icons-material";
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import { Analytics } from "@vercel/analytics/react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useReactToPrint } from "react-to-print";
import MenuAdmin from "@/components/admin/menu";
import ProtectPage from "../../components/protectPage";

function OrderTicket({ id, enabled }: { id: string; enabled: boolean }) {
  const {
    total,
    information,
    orderError,
    clientList,
    clientError,
    retryOrder,
    retryClients,
  } = useOrderPrint(id, enabled);
  const hasRegisteredPayment = Boolean(information?.payment);
  const waiterName = useWaiterName(information?.waiter);
  const {
    handleSavePaymentInfo,
    setPaymentInfo,
    isSaved,
    saving,
    paymentInfo,
  } = useOrderAdminActions(id, hasRegisteredPayment);
  const componentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ content: () => componentRef.current });
  const [showClient, setShowClient] = useState(false);
  const [clientId, setClientId] = useState("");
  const client = clientList?.find(({ uuid }) => uuid === clientId);
  const saved = hasRegisteredPayment || isSaved;

  const DISABLED_SAVE = paymentInfo?.isIncomplete === true || isSaved;
  const IS_WITH_DISCOUNT =
    paymentInfo &&
    paymentInfo?.discount !== undefined &&
    paymentInfo?.discount !== 0;
  const SHOW_PAYMENT_INFO = information?.payment || isSaved;

  return (
    <>
      <PageHeader
        title='Ticket de la orden'
        description={(information && orderTableLabel(information)) || undefined}
        icon={<ReceiptLongOutlined />}
      />
      {orderError && (
        <Alert
          severity='error'
          action={
            <button
              type='button'
              className={secondaryButton}
              onClick={retryOrder}
            >
              Reintentar
            </button>
          }
        >
          No se pudo cargar la orden.
        </Alert>
      )}
      {!orderError && information === undefined && (
        <p role='status' className={orderPanel}>
          Cargando orden…
        </p>
      )}
      {information === null && (
        <p className={orderPanel}>No encontramos esta orden.</p>
      )}
      {information && (
        <div className='grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
          <section
            className={`${orderPanel} space-y-4`}
            aria-labelledby='ticket-payment'
          >
            <h2 id='ticket-payment' className='text-lg font-semibold'>
              Información de pago
            </h2>
            {saved && <Alert severity='success'>Pago registrado.</Alert>}
            <PaymentButtons
              disabledSave={
                !paymentInfo || paymentInfo.isIncomplete === true || saved
              }
              disabledPrint={!hasRegisteredPayment}
              onAddClient={() => setShowClient(true)}
              onPrint={() => {
                if (hasRegisteredPayment) print();
              }}
              onSave={handleSavePaymentInfo}
              saving={saving}
            />
            <PaymentForm
              key={information.payment ? "paid" : "unpaid"}
              total={total}
              onChange={setPaymentInfo}
              paymentInfo={information.payment}
            />
          </section>
          <section
            className={`${orderPanel} space-y-4`}
            aria-labelledby='ticket-preview'
          >
            <h2 id='ticket-preview' className='text-lg font-semibold'>
              Vista previa del ticket
            </h2>
            <PaymentTicketComponent
              ref={componentRef}
              information={information}
              total={total}
              waiterName={waiterName}
              selectedClients={client ? [client] : []}
              showPaymentInfo={hasRegisteredPayment}
              showDiscount={Number(information.payment?.discount ?? 0) !== 0}
            />
          </section>
        </div>
      )}
      <Dialog
        open={showClient}
        onClose={() => setShowClient(false)}
        fullWidth
        maxWidth='sm'
        PaperProps={{ sx: { borderRadius: 4 } }}
        aria-labelledby='ticket-client'
      >
        <DialogTitle id='ticket-client'>Cliente del ticket</DialogTitle>
        <DialogContent dividers>
          {clientError ? (
            <Alert
              severity='error'
              action={
                <button
                  type='button'
                  className={secondaryButton}
                  onClick={retryClients}
                >
                  Reintentar
                </button>
              }
            >
              No se pudo cargar el directorio.
            </Alert>
          ) : !clientList ? (
            <p role='status'>Cargando clientes…</p>
          ) : clientList.length === 0 ? (
            <p>No hay clientes registrados.</p>
          ) : (
            <TextField
              select
              fullWidth
              label='Cliente'
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
            >
              <MenuItem value=''>Sin cliente</MenuItem>
              {clientList.map((item) => (
                <MenuItem key={item.uuid} value={item.uuid}>
                  {item.name} · {item.phone}
                </MenuItem>
              ))}
            </TextField>
          )}
        </DialogContent>
        <DialogActions>
          <button
            type='button'
            className={secondaryButton}
            onClick={() => setShowClient(false)}
          >
            Cerrar
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default function PrintOrderPage() {
  const router = useRouter();
  const profile = useSelector((store: RootRedux) => store.user.type);
  const id =
    typeof router.query.id === "string" &&
    !/[.#$\[\]/\u0000-\u001f\u007f]/.test(router.query.id)
      ? router.query.id
      : "";

  return (
    <ProtectPage push={router.push} requiredProfiles={`${ADMIN},${CASHER}`}>
      <Head>
        <title>Ticket | Órdenes</title>
      </Head>
      <div className='flex min-h-screen bg-slate-100'>
        {profile === ADMIN && (
          <MenuAdmin router={router} basePath='/admin/orders' />
        )}
        <main className='min-w-0 flex-1 px-3 py-5 text-slate-900 sm:px-8 lg:py-10'>
          <div className='mx-auto max-w-6xl space-y-5'>
            <Link
              href={profile === CASHER ? "/casher/orders" : "/admin/orders"}
              className={secondaryButton}
            >
              <ArrowBack fontSize='small' /> Volver a órdenes
            </Link>
            {id ? (
              <OrderTicket
                key={id}
                id={id}
                enabled={profile === ADMIN || profile === CASHER}
              />
            ) : (
              <p className={orderPanel} role='status'>
                {router.isReady
                  ? "No encontramos esta orden."
                  : "Cargando orden…"}
              </p>
            )}
          </div>
        </main>
      </div>
      <Analytics />
    </ProtectPage>
  );
}
