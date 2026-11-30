import { currencyFormat } from "@/utils/formats";
import { FinancialResponse, TableSalesHour } from "../type";

type Props = {
  list: FinancialResponse[];
};

export const TableSalesForHour = ({ list }: Props) => {
  const rows = new Map<string, TableSalesHour>();
  for (const { data } of list) {
    for (const order of data) {
      if (!order.payment) continue;
      const hour = order.createAtHour;
      const row = rows.get(hour) ?? { hour, total: 0 };
      row.total += order.payment.total;
      rows.set(hour, row);
    }
  }
  const sales = Array.from(rows.values()).sort((a, b) =>
    (a.hour || "24").localeCompare(b.hour || "24"),
  );

  return (
    <section className='min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm text-sm'>
      <h2 className='border-b border-slate-200 px-4 py-3 text-base font-semibold'>
        Ventas por hora del día
      </h2>
      <div className='flex flex-col [&>*:nth-child(even)]:bg-slate-50 overflow-y-auto max-h-[400px]'>
        {sales.map((itm) => (
          <div key={itm.hour} className='w-full flex flex-row p-2'>
            <div className='basis-1/2'>
              {itm.hour ? `${itm.hour}:00` : "Sin hora"}
            </div>
            <div className='basis-1/2'>{currencyFormat(itm.total)}</div>
          </div>
        ))}
      </div>
    </section>
  );
};
