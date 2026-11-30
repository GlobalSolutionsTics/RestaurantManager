import { PageHeader } from "@/components/PageHeader";
import { DailyExpenses } from "@/ui/expenses/DailyExpenses";
import { ExpenseEditor } from "@/ui/expenses/ExpenseEditor";
import { expensePanel, frequencyLabels } from "@/ui/expenses/constants";
import { useExpenseRecords } from "@/ui/expenses/hooks/useExpenseRecords";
import { currencyFormat } from "@/utils/formats";
import { ADMIN } from "@/utils/users";
import { AddRounded, PriceChangeOutlined } from "@mui/icons-material";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Tab,
  Tabs,
} from "@mui/material";
import Head from "next/head";
import { useRouter } from "next/router";
import MenuAdmin from "@/components/admin/menu";
import ProtectPage from "../components/protectPage";

export default function ExpensesPage() {
  const router = useRouter();
  const expenses = useExpenseRecords();
  const closeEditor = () => {
    if (!expenses.busy) expenses.setDraft(null);
  };
  const closeDelete = () => {
    if (!expenses.busy) expenses.setDeleting(null);
  };

  return (
    <ProtectPage push={router.push} requiredProfiles={ADMIN}>
      <Head>
        <title>Gastos | Administración</title>
      </Head>
      <div className='flex min-h-screen bg-slate-100'>
        <MenuAdmin basePath={router.pathname} router={router} />
        <main className='min-w-0 flex-1 px-3 py-5 text-slate-900 sm:px-8 lg:py-10'>
          <div className='mx-auto max-w-6xl space-y-6'>
            <PageHeader title='Gastos' icon={<PriceChangeOutlined />} />
            {expenses.listError && (
              <Alert
                severity='error'
                action={<Button onClick={expenses.load}>Reintentar</Button>}
              >
                {expenses.listError}
              </Alert>
            )}
            {expenses.loading ? (
              <p className={expensePanel} role='status'>
                Cargando gastos…
              </p>
            ) : (
              !expenses.listError && (
                <DailyExpenses
                  date={expenses.date}
                  fixed={expenses.fixed}
                  variable={expenses.variable}
                  onDateChange={expenses.setDate}
                />
              )
            )}
            {expenses.notice && (
              <Alert severity='success'>{expenses.notice}</Alert>
            )}
            <div className={`${expensePanel} space-y-4`}>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Tabs
                  value={expenses.tab}
                  onChange={(_, next) => expenses.setTab(next)}
                  aria-label='Tipos de gastos'
                  variant='scrollable'
                >
                  <Tab
                    value='fixed'
                    label='Gastos fijos'
                    id='expenses-fixed'
                    aria-controls='expense-records'
                  />
                  <Tab
                    value='variable'
                    label='Gastos variables'
                    id='expenses-variable'
                    aria-controls='expense-records'
                  />
                </Tabs>
                <button
                  type='button'
                  disabled={expenses.loading || Boolean(expenses.listError)}
                  onClick={() => expenses.openEditor()}
                  className='inline-flex items-center gap-2 rounded-xl bg-blue-dark px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50'
                >
                  <AddRounded fontSize='small' />{" "}
                  {expenses.tab === "fixed"
                    ? "Agregar gasto fijo"
                    : "Agregar gasto variable"}
                </button>
              </div>
              <div
                role='tabpanel'
                id='expense-records'
                aria-labelledby={`expenses-${expenses.tab}`}
              >
                {!expenses.loading &&
                  !expenses.listError &&
                  (expenses.visible.length ? (
                    <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
                      {expenses.visible.map((item) => (
                        <li
                          key={item.id}
                          className='min-w-0 rounded-2xl border border-slate-200 p-4'
                        >
                          <h2 className='break-words font-semibold'>
                            {item.name}
                          </h2>
                          <p className='mt-1 font-semibold text-blue-dark'>
                            {currencyFormat(item.cents / 100)}
                          </p>
                          <p className='mt-2 text-sm text-slate-600'>
                            {item.kind === "variable" ? "Fecha" : "Desde"}{" "}
                            <time dateTime={item.date}>{item.date}</time>
                            {item.kind !== "variable" &&
                              ` · ${frequencyLabels[item.frequency]}`}
                          </p>
                          {item.kind === "other" && (
                            <p className='mt-2 break-words text-sm text-slate-600'>
                              {item.description}
                            </p>
                          )}
                          {item.kind === "payroll" && (
                            <p className='mt-2 text-sm text-slate-600'>
                              {item.youthProgram
                                ? "Nómina · Jóvenes Construyendo el Futuro"
                                : "Nómina"}
                            </p>
                          )}
                          <div className='mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2'>
                            <Button
                              size='small'
                              aria-label={`Editar ${item.name}`}
                              onClick={() => expenses.openEditor(item)}
                            >
                              Editar
                            </Button>
                            <Button
                              size='small'
                              color='error'
                              aria-label={`Eliminar ${item.name}`}
                              onClick={() => expenses.confirmDelete(item)}
                            >
                              Eliminar
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-600'>
                      Aún no hay gastos{" "}
                      {expenses.tab === "fixed" ? "fijos" : "variables"}{" "}
                      registrados.
                    </p>
                  ))}
              </div>
            </div>
          </div>
        </main>
      </div>
      {expenses.draft && (
        <ExpenseEditor
          draft={expenses.draft}
          onChange={expenses.setDraft}
          onClose={closeEditor}
          onSave={expenses.save}
          editing={expenses.editing}
          busy={expenses.busy}
          error={expenses.error}
          canSave={expenses.canSave}
          zeroPayroll={Boolean(expenses.zeroPayroll)}
        />
      )}
      <Dialog
        open={Boolean(expenses.deleting)}
        onClose={closeDelete}
        aria-labelledby='delete-expense'
      >
        <DialogTitle id='delete-expense'>Eliminar gasto</DialogTitle>
        <DialogContent>
          <p>¿Quieres eliminar «{expenses.deleting?.name}»?</p>
          {expenses.deleting?.kind !== "variable" && (
            <p className='mt-2 text-sm text-slate-600'>
              El gasto dejará de aparecer en los reportes de los periodos en los
              que se repetía.
            </p>
          )}
          {expenses.error && (
            <Alert severity='error' className='mt-3'>
              {expenses.error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={expenses.busy} onClick={closeDelete}>
            Cancelar
          </Button>
          <Button
            color='error'
            disabled={expenses.busy}
            onClick={expenses.remove}
          >
            {expenses.busy ? "Eliminando…" : "Eliminar gasto"}
          </Button>
        </DialogActions>
      </Dialog>
    </ProtectPage>
  );
}
