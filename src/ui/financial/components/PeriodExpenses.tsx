import type { FinancialResponse } from "../type";
import { currencyFormat } from "@/utils/formats";

export function PeriodExpenses({ list }: { list: FinancialResponse[] }) {
  const rows = list.flatMap(({ date, expenses }) =>
    (expenses ?? []).map((expense) => ({ ...expense, date })),
  );
  const fixed = rows.reduce(
    (sum, row) => sum + (row.kind === "fixed" ? row.cents : 0),
    0,
  );
  const variable = rows.reduce(
    (sum, row) => sum + (row.kind === "variable" ? row.cents : 0),
    0,
  );
  return (
    <section
      className='min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'
      aria-labelledby='period-expenses'
    >
      <h2
        id='period-expenses'
        className='border-b border-slate-200 px-4 py-3 text-base font-semibold'
      >
        Gastos del periodo
      </h2>
      <dl className='grid gap-3 p-4 text-sm sm:grid-cols-3'>
        <div>
          <dt>Gastos fijos</dt>
          <dd className='font-semibold'>{currencyFormat(fixed / 100)}</dd>
        </div>
        <div>
          <dt>Gastos variables</dt>
          <dd className='font-semibold'>{currencyFormat(variable / 100)}</dd>
        </div>
        <div>
          <dt>Total de gastos</dt>
          <dd className='font-semibold'>
            {currencyFormat((fixed + variable) / 100)}
          </dd>
        </div>
      </dl>
      {rows.length > 0 ? (
        <div className='overflow-x-auto'>
          <table
            className='w-full text-left text-sm'
            aria-label='Detalle de gastos del periodo'
          >
            <thead className='border-y border-slate-200 bg-slate-50'>
              <tr>
                <th scope='col' className='px-4 py-2'>
                  Fecha
                </th>
                <th scope='col' className='px-4 py-2'>
                  Gasto
                </th>
                <th scope='col' className='px-4 py-2'>
                  Tipo
                </th>
                <th scope='col' className='px-4 py-2 text-right'>
                  Monto
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
              {rows.map(({ id, date, name, kind, cents }) => (
                <tr key={`${date}-${id}`}>
                  <td className='px-4 py-2'>{date}</td>
                  <td className='px-4 py-2'>{name}</td>
                  <td className='px-4 py-2'>
                    {kind === "fixed" ? "Fijo" : "Variable"}
                  </td>
                  <td className='px-4 py-2 text-right tabular-nums'>
                    {currencyFormat(cents / 100)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className='px-4 pb-4 text-sm text-slate-600'>
          No hay gastos en el periodo consultado.
        </p>
      )}
    </section>
  );
}
