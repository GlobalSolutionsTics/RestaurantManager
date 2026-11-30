import { paymentMethods } from "@/mvvm/finance/constants";
import { currencyFormat } from "@/utils/formats";
import type { FinancialResponse } from "../type";

const normalize = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function PeriodPayments({ list }: { list: FinancialResponse[] }) {
  const totals = { tdc: 0, tdd: 0, efective: 0, vales: 0 };
  for (const day of list) {
    for (const { payment } of day.data) {
      if (!payment) continue;
      for (const method of payment.methods) {
        const name = normalize(method.label);
        const match = paymentMethods.find(
          ([key, label]) =>
            name === normalize(label) ||
            name === key ||
            (key === "tdd" && name === "mdd"),
        );
        if (!match) continue;
        const [key] = match;
        // Legacy orders have a single method and an already net total.
        const change =
          key === "efective" && method.amount !== undefined
            ? payment.change
            : 0;
        totals[key] += Math.round(
          ((method.amount ?? payment.total) - change) * 100,
        );
      }
    }
  }
  return (
    <section className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'>
      <h2 className='mb-3 text-lg font-semibold'>Pagos por método</h2>
      <dl className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        {paymentMethods.map(([key, label]) => (
          <div key={key} className='rounded-xl bg-slate-50 p-3'>
            <dt className='text-sm text-slate-600'>{label}</dt>
            <dd className='font-semibold tabular-nums'>
              {currencyFormat(totals[key] / 100)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
