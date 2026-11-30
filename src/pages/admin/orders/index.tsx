import { PageHeader } from "@/components/PageHeader";
import { useAdminOrders } from "@/hooks/Orders/useAdminOrders";
import type { RootRedux } from "@/store/store";
import { AdminOrderCard } from "@/ui/adminOrders/AdminOrderCard";
import { orderPanel, secondaryButton } from "@/ui/adminOrders/constants";
import { ADMIN } from "@/utils/users";
import { FilterFramesOutlined } from "@mui/icons-material";
import { Alert } from "@mui/material";
import { Analytics } from "@vercel/analytics/react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useState } from "react";
import { useSelector } from "react-redux";
import MenuAdmin from "@/components/admin/menu";
import ProtectPage from "../components/protectPage";

export default function OrdersPage() {
  const router = useRouter();
  const profile = useSelector((store: RootRedux) => store.user.type);
  const { open, closed, state, retry } = useAdminOrders(profile === ADMIN);
  const [closedView, setClosedView] = useState(false);
  const visible = closedView ? closed : open;

  return (
    <ProtectPage push={router.push} requiredProfiles={ADMIN}>
      <Head>
        <title>Órdenes | Administración</title>
      </Head>
      <div className='flex min-h-screen bg-slate-100'>
        <MenuAdmin router={router} basePath={router.pathname} />
        <main className='min-w-0 flex-1 px-3 py-5 text-slate-900 sm:px-8 lg:py-10'>
          <div className='mx-auto max-w-6xl space-y-6'>
            <PageHeader
              title='Órdenes'
              description='Consulta las órdenes del día y administra sus tickets.'
              icon={<FilterFramesOutlined />}
            />
            <div className='grid items-start gap-4 lg:grid-cols-[minmax(12rem,1fr)_minmax(0,3fr)]'>
              <section className={orderPanel} aria-label='Filtrar órdenes'>
                <h2 className='mb-3 text-lg font-semibold'>Estado</h2>
                <div className='grid gap-1'>
                  {[
                    { closed: false, label: "Abiertas", count: open.length },
                    { closed: true, label: "Cerradas", count: closed.length },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type='button'
                      aria-pressed={closedView === item.closed}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-dark ${
                        closedView === item.closed
                          ? "bg-blue-dark text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                      onClick={() => setClosedView(item.closed)}
                    >
                      {item.label}
                      <span>{item.count}</span>
                    </button>
                  ))}
                </div>
              </section>
              <section
                className='min-w-0 space-y-4'
                aria-labelledby='admin-orders-list'
              >
                <div className={orderPanel}>
                  <h2 id='admin-orders-list' className='text-lg font-semibold'>
                    {closedView ? "Órdenes cerradas" : "Órdenes abiertas"}
                  </h2>
                </div>
                {state === "loading" && (
                  <p className={orderPanel} role='status'>
                    Cargando órdenes…
                  </p>
                )}
                {state === "error" && (
                  <Alert
                    severity='error'
                    action={
                      <button
                        type='button'
                        className={secondaryButton}
                        onClick={retry}
                      >
                        Reintentar
                      </button>
                    }
                  >
                    No se pudieron cargar las órdenes.
                  </Alert>
                )}
                {state === "ready" && visible.length === 0 && (
                  <p className='rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600'>
                    No hay órdenes {closedView ? "cerradas" : "abiertas"} para
                    hoy.
                  </p>
                )}
                {visible.length > 0 && (
                  <ul className='grid gap-3 xl:grid-cols-2'>
                    {visible.map((order) => (
                      <AdminOrderCard key={order.uuid} order={order} />
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
      <Analytics />
    </ProtectPage>
  );
}
