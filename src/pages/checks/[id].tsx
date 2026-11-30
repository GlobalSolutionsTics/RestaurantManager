import { PageHeader } from "@/components/PageHeader";
import {
  OrderStatus,
  orderPanel,
  orderSecondaryButton,
} from "@/components/orders/WaiterOrderLayout";
import { StatusEnum } from "@/enums/states.enum";
import { trackingStatus, trackingSteps } from "@/ui/checks/constants";
import { useOrderTracking } from "@/ui/checks/hooks/useOrderTracking";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { currencyFormat } from "@/utils/formats";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";

export default function CheckPage() {
  const { isReady, query } = useRouter();
  const id = isReady && typeof query.id === "string" ? query.id : "";
  const { order, dishes, total, loading, error, retry } = useOrderTracking(id);
  const status = order && trackingStatus[order.status];

  return (
    <>
      <Head>
        <title>Progreso de mi orden</title>
      </Head>
      <main className='min-h-screen bg-slate-100 px-4 py-5 text-slate-900 sm:px-8 lg:py-8'>
        <div className='mx-auto max-w-4xl space-y-5'>
          <PageHeader
            title='Progreso de mi orden'
            icon={
              <Image
                src='/logo_sin_fondo.png'
                alt='Marisquerida'
                width={40}
                height={40}
                className='object-contain'
              />
            }
          />
          {(!isReady || loading) && (
            <p role='status' className={orderPanel}>
              Cargando orden…
            </p>
          )}
          {error && (
            <div
              role='alert'
              className={`${orderPanel} flex flex-wrap items-center justify-between gap-3`}
            >
              <p>No se pudo cargar la orden.</p>
              <button
                type='button'
                className={orderSecondaryButton}
                onClick={retry}
              >
                Reintentar
              </button>
            </div>
          )}
          {isReady && !loading && !error && !order && (
            <p className={orderPanel}>No encontramos esta orden.</p>
          )}
          {order && (
            <>
              <section className={orderPanel} aria-labelledby='tracking-title'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <div>
                    <h2 id='tracking-title' className='text-lg font-semibold'>
                      {order.orderId > 0
                        ? `Orden #${order.orderId}`
                        : "Mi orden"}
                    </h2>
                    <p className='text-sm text-slate-600'>
                      {order.tableNumber === DEFAULT_TABLE_LLEVAR
                        ? "Para llevar"
                        : `Mesa ${order.tableNumber}`}
                    </p>
                  </div>
                  <div role='status'>
                    {order.status === StatusEnum.CREATED ? (
                      <span className='text-sm font-semibold text-slate-700'>
                        Registrada
                      </span>
                    ) : (
                      <OrderStatus status={order.status} />
                    )}
                  </div>
                </div>
                {order.status !== StatusEnum.CANCELED && (
                  <ol
                    aria-label='Etapas de la orden'
                    className='mt-4 grid grid-cols-3 gap-2'
                  >
                    {trackingSteps.map(({ label, Icon }, index) => {
                      const completed = index <= (status?.step ?? -1);
                      const current =
                        index === status?.step &&
                        order.status !== StatusEnum.CLOSED;
                      return (
                        <li
                          key={label}
                          aria-current={current ? "step" : undefined}
                          className={`flex flex-col items-center gap-2 rounded-xl px-1 py-3 text-center text-xs font-semibold sm:text-sm ${
                            current
                              ? "bg-blue-dark text-white"
                              : completed
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon fontSize='small' aria-hidden='true' />
                          {label}
                        </li>
                      );
                    })}
                  </ol>
                )}
                <p className='mt-4 text-sm text-slate-700'>
                  {status?.message ??
                    "Estamos consultando el estado de tu orden."}
                </p>
              </section>
              <section className={orderPanel} aria-labelledby='tracking-dishes'>
                <h2 id='tracking-dishes' className='text-lg font-semibold'>
                  Platillos
                </h2>
                {dishes.length ? (
                  <ul className='mt-2 divide-y divide-slate-200'>
                    {dishes.map((dish) => (
                      <li
                        key={dish.key}
                        className='flex items-center justify-between gap-3 py-3'
                      >
                        <div className='min-w-0'>
                          <p className='break-words font-semibold'>
                            {dish.name}
                          </p>
                          <p className='text-sm text-slate-600'>
                            {dish.number} × {currencyFormat(dish.price)}
                          </p>
                        </div>
                        <p className='shrink-0 font-semibold tabular-nums'>
                          {currencyFormat(dish.number * dish.price)}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className='mt-3 text-sm text-slate-600'>
                    La orden no tiene platillos.
                  </p>
                )}
                <dl className='mt-3 border-t border-slate-200 pt-3'>
                  <div className='flex justify-between gap-3 text-lg font-semibold'>
                    <dt>Total de platillos</dt>
                    <dd className='tabular-nums'>{currencyFormat(total)}</dd>
                  </div>
                </dl>
              </section>
            </>
          )}
        </div>
      </main>
    </>
  );
}
