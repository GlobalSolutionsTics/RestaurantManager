import { currencyFormat } from "@/utils/formats";
import { FinancialResponse, TableSales } from "../type";

type Props = {
  list: FinancialResponse[];
};

export const TableSalesForDays = ({ list }: Props) => {
  const getDay = (val: number) => {
    switch (val) {
      case 0:
        return "Domingo";
      case 1:
        return "Lunes";
      case 2:
        return "Martes";
      case 3:
        return "Miercoles";
      case 4:
        return "Jueves";
      case 5:
        return "Viernes";
      case 6:
        return "Sabado";
    }
  };

  const rows = new Map<number, TableSales>();
  for (const { data } of list) {
    for (const order of data) {
      if (!order.payment) continue;
      const day = order.createAtDay;
      const row = rows.get(day) ?? { day, total: 0 };
      row.total += order.payment.total;
      rows.set(day, row);
    }
  }
  const sales = Array.from(rows.values()).sort((a, b) => a.day - b.day);

  return (
    <section className='min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm text-sm'>
      <h2 className='border-b border-slate-200 px-4 py-3 text-base font-semibold'>
        Ventas por dia de la semana en el periodo
      </h2>
      <div className='flex flex-col [&>*:nth-child(even)]:bg-slate-50 overflow-y-auto max-h-[400px]'>
        {sales.map((itm) => (
          <div key={itm.day} className='w-full flex flex-row p-2'>
            <div className='basis-1/2'>{getDay(Number(itm.day))}</div>
            <div className='basis-1/2'>{currencyFormat(itm.total)}</div>
          </div>
        ))}
      </div>
    </section>
  );
};
