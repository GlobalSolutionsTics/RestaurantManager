import { FinancialResponse, TableWaiter } from "../type";
import { currencyFormat } from "@/utils/formats";
import WaiterName from "@/components/waiter/WaiterName";

type Props = {
  list: FinancialResponse[];
};

export const TableSalesForWaiter = ({ list }: Props) => {
  const rows = new Map<string, TableWaiter>();
  for (const { data } of list) {
    for (const order of data) {
      if (!order.payment) continue;
      const uuid = order.waiter;
      const row = rows.get(uuid) ?? { uuid, name: "", total: 0, propine: 0 };
      row.total += order.payment.total;
      row.propine += order.payment.propina;
      rows.set(uuid, row);
    }
  }
  const sales = Array.from(rows.values());

  return (
    <section className='min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm text-sm'>
      <h2 className='border-b border-slate-200 px-4 py-3 text-base font-semibold'>
        Venta por mesero
      </h2>
      <table className='w-full'>
        <thead className='bg-slate-50 text-slate-700 [&_th]:p-2'>
          <tr>
            <th>Mesero</th>
            <th>Venta</th>
            <th>Propinas recibidas</th>
          </tr>
        </thead>
        <tbody className='[&>*:nth-child(even)]:bg-slate-50'>
          {sales.map((itm) => (
            <tr key={itm.uuid}>
              <td className='p-2'>
                <WaiterName waiterId={itm.uuid} />
              </td>
              <td className='p-2 text-center'>{currencyFormat(itm.total)}</td>
              <td className='p-2 text-center'>{currencyFormat(itm.propine)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
