import { currencyFormat } from "@/utils/formats";
import { TextField } from "@mui/material";
import { expensePanel } from "./constants";

export function DailyExpenses({
  date,
  fixed,
  variable,
  onDateChange,
}: {
  date: string;
  fixed: number;
  variable: number;
  onDateChange: React.Dispatch<string>;
}) {
  const total = fixed + variable;
  const fixedPercent = total ? (fixed * 100) / total : 0;

  return (
    <section
      className={`${expensePanel} space-y-4`}
      aria-labelledby='daily-expenses'
    >
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2 id='daily-expenses' className='text-lg font-semibold'>
          Gastos del día
        </h2>
        <TextField
          type='date'
          size='small'
          label='Fecha de consulta'
          value={date}
          InputLabelProps={{ shrink: true }}
          onChange={(event) => onDateChange(event.target.value)}
        />
      </div>
      <div className='flex flex-wrap items-center gap-6'>
        <div
          role='img'
          aria-label={
            total
              ? `Gastos fijos ${currencyFormat(
                  fixed / 100,
                )} y variables ${currencyFormat(variable / 100)}`
              : "Sin importe para la fecha seleccionada"
          }
          className='h-32 w-32 shrink-0 rounded-full bg-slate-100'
          style={
            total
              ? {
                  background: `conic-gradient(#204278 0% ${fixedPercent}%, #4084A2 ${fixedPercent}% 100%)`,
                }
              : undefined
          }
        />
        <dl className='grid gap-2 text-sm'>
          <div className='flex items-center gap-2'>
            <span
              className='h-3 w-3 rounded-full bg-blue-dark'
              aria-hidden='true'
            />
            <dt>Gastos fijos</dt>
            <dd className='font-semibold'>{currencyFormat(fixed / 100)}</dd>
          </div>
          <div className='flex items-center gap-2'>
            <span className='h-3 w-3 rounded-full bg-aqua' aria-hidden='true' />
            <dt>Gastos variables</dt>
            <dd className='font-semibold'>{currencyFormat(variable / 100)}</dd>
          </div>
        </dl>
      </div>
      {!total && (
        <p className='text-sm text-slate-600'>
          Sin importe para la fecha seleccionada.
        </p>
      )}
    </section>
  );
}
