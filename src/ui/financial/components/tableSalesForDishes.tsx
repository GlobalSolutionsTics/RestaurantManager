import { currencyFormat } from "@/utils/formats";
import { FinancialResponse, TableSalesDishes } from "../type";

type Props = {
  list: FinancialResponse[];
};

export const TableSalesForDishes = ({ list }: Props) => {
  const rows = new Map<string, TableSalesDishes>();
  for (const { data } of list) {
    for (const order of data) {
      if (!order.payment) continue;
      for (const dish of order.dishesDescription) {
        if (dish.number === 0) continue;
        const key = JSON.stringify([dish.id, dish.name, dish.price]);
        const row = rows.get(key) ?? {
          uuid: key,
          name: dish.name,
          price: dish.price,
          units: 0,
          total: 0,
        };
        row.units += dish.number;
        row.total += dish.price * dish.number;
        rows.set(key, row);
      }
    }
  }
  const sales = Array.from(rows.values()).sort((a, b) => b.units - a.units);

  return (
    <section className='min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm text-sm'>
      <h2 className='border-b border-slate-200 px-4 py-3 text-base font-semibold'>
        Platillos que más vendieron
      </h2>
      <div className='flex bg-slate-50 p-2 font-medium text-slate-700'>
        <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
          Platillo
        </div>
        <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
          Unidades
        </div>
        <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
          Precio unit
        </div>
        <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
          Importe bruto
        </div>
      </div>
      <div className='flex flex-col [&>*:nth-child(even)]:bg-slate-50 overflow-y-auto max-h-[400px]'>
        {sales.map((itm) => (
          <div key={itm.uuid} className='w-full flex flex-row p-2'>
            <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
              {itm.name}
            </div>
            <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
              {itm.units}
            </div>
            <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
              {currencyFormat(itm.price)}
            </div>
            <div className='min-w-0 basis-1/4 break-words px-1 text-center'>
              {currencyFormat(itm.total)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
