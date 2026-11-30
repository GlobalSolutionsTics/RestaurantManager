import { PeriodPayments } from "@/ui/financial/components/PeriodPayments";
import { PeriodExpenses } from "@/ui/financial/components/PeriodExpenses";
import { ContabilityTour, ContabilityTourHelp } from "@/tour/admin/contability";
import { useContability } from "@/ui/financial/hooks/useContability";
import { useRouter } from "next/router";
import { DatePicker } from "@mui/x-date-pickers";
import { Alert } from "@mui/material";
import { ADMIN } from "@/utils/users";
import { RequestQuote } from "@mui/icons-material";
import Head from "next/head";
import { PageHeader } from "@/components/PageHeader";
import ProtectPage from "../components/protectPage";
import MenuAdmin from "@/components/admin/menu";
import TableDishes from "@/ui/financial/components/tableDishes";
import { TableSalesForDays } from "@/ui/financial/components/tableSalesForDay";
import PanelStatisticsFinancial from "@/ui/financial/components/panelStatistics";
import { TableSalesForHour } from "@/ui/financial/components/tableSalesForHour";
import { TicketModalCheck } from "@/ui/financial/components/ticketModalCheck";
import { TicketCheck } from "@/ui/financial/components/ticketCheck";
import { TableSalesForDishes } from "@/ui/financial/components/tableSalesForDishes";
import { TableSalesForWaiter } from "@/ui/financial/components/tableSalesForWaiter";

const ContabilityPage = () => {
  const router = useRouter();
  const {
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
  } = useContability();

  return (
    <ProtectPage push={router.push} requiredProfiles={ADMIN}>
      <Head>
        <title>Contabilidad | Administración</title>
      </Head>
      <div className='flex min-h-screen bg-slate-100'>
        <MenuAdmin basePath={router.pathname} router={router} />
        <main className='min-w-0 flex-1 px-3 py-5 text-slate-900 sm:px-8 lg:py-10'>
          <ContabilityTour>
            <div className='mx-auto max-w-6xl space-y-6'>
              <PageHeader
                title='Contabilidad de tu negocio'
                description='Consulta las ventas, filtra por fechas y revisa el desempeño de tus empleados durante el periodo seleccionado.'
                icon={<RequestQuote />}
                actions={
                  <div className='ml-auto flex max-w-full flex-wrap items-center justify-end gap-2'>
                    <ContabilityTourHelp />
                  </div>
                }
              />
              <form
                data-contability-tour='period'
                aria-label='Filtrar por periodo'
                className='grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]'
                onSubmit={(event) => {
                  event.preventDefault();
                  search();
                }}
              >
                <DatePicker
                  value={initialDate}
                  onChange={setInitialDate}
                  format='YYYY/MM/DD'
                  label='Fecha inicial'
                  slotProps={{
                    field: { clearable: true },
                    textField: { fullWidth: true, size: "small" },
                  }}
                />
                <DatePicker
                  value={finishDate}
                  onChange={setFinishDate}
                  format='YYYY/MM/DD'
                  label='Fecha final'
                  slotProps={{
                    field: { clearable: true },
                    textField: { fullWidth: true, size: "small" },
                  }}
                />
                <button
                  type='submit'
                  disabled={!datesValid}
                  className='min-h-[2.5rem] rounded-xl bg-blue-dark px-4 text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-dark disabled:bg-slate-200 disabled:text-slate-600 sm:col-span-2 lg:col-span-1'
                >
                  Ver periodo
                </button>
              </form>
              {loading && <p role='status'>Consultando periodo…</p>}
              {error && <Alert severity='error'>{error}</Alert>}
              <PeriodPayments list={listSelected} />
              <div data-contability-tour='statistics'>
                <PanelStatisticsFinancial list={listSelected} />
              </div>
              <PeriodExpenses list={listSelected} />
              <div className='grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
                <div
                  data-contability-tour='orders'
                  className='min-w-0 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm'
                >
                  <div className='min-w-[38rem]'>
                    <TableDishes
                      list={listSelected}
                      onCheck={setOrderToCheck}
                    />
                  </div>
                </div>
                <div className='min-w-0' data-contability-tour='days'>
                  <TableSalesForDays list={listSelected} />
                </div>
              </div>
              <div className='grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3'>
                <div className='min-w-0' data-contability-tour='waiters'>
                  <TableSalesForWaiter list={listSelected} />
                </div>
                <div className='min-w-0' data-contability-tour='hours'>
                  <TableSalesForHour list={listSelected} />
                </div>
                <div className='min-w-0' data-contability-tour='dishes'>
                  <TableSalesForDishes list={listSelected} />
                </div>
              </div>
              <TicketModalCheck
                isOpen={Boolean(orderToCheck)}
                onClose={() => setOrderToCheck(undefined)}
              >
                <TicketCheck order={orderToCheck} />
              </TicketModalCheck>
            </div>
          </ContabilityTour>
        </main>
      </div>
    </ProtectPage>
  );
};

export default ContabilityPage;
