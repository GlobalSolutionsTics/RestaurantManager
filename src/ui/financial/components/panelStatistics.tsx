import { currencyFormat } from "@/utils/formats";
import { FinancialResponse } from "../type";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";

type Props = {
  list: FinancialResponse[];
};

const PanelStatisticsFinancial = ({ list }: Props) => {
  let total = 0;
  let variableCents = 0;
  let totalDiscount = 0;
  let totalPropine = 0;
  let totalTravel = 0;
  let tablesAttended = 0;
  let dinersAttended = 0;
  let dinersInHouse = 0;
  let tablesWithDiners = 0;
  let dishesAttended = 0;
  let dishesInHouse = 0;
  let salesForTravel = 0;
  let inHouseSales = 0;
  let paidInHouseOrders = 0;

  for (const { data, expenses } of list) {
    variableCents += (expenses ?? []).reduce(
      (sum, expense) =>
        expense.kind === "variable" ? sum + expense.cents : sum,
      0,
    );
    for (const order of data) {
      const units = order.dishesDescription.reduce(
        (sum, dish) => sum + dish.number,
        0,
      );
      dishesAttended += units;
      dinersAttended += order.diners ?? 0;
      if (order.tableNumber === DEFAULT_TABLE_LLEVAR) {
        totalTravel++;
        salesForTravel += order.payment?.total ?? 0;
      } else {
        tablesAttended++;
        if (order.diners !== null) {
          tablesWithDiners++;
          dinersInHouse += order.diners;
        }
        dishesInHouse += units;
        if (order.payment) {
          paidInHouseOrders++;
          inHouseSales += order.payment.total;
        }
      }
      if (order.payment) {
        total += order.payment.total;
        totalDiscount += order.payment.discount;
        totalPropine += order.payment.propina;
      }
    }
  }

  const averageDishesTable = tablesAttended
    ? Math.round(dishesInHouse / tablesAttended)
    : 0;
  const averageTab = paidInHouseOrders ? inHouseSales / paidInHouseOrders : 0;

  const averageDiners = tablesWithDiners ? dinersInHouse / tablesWithDiners : 0;

  return (
    <section className='min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
      <h2 className='border-b border-slate-200 px-4 py-3 text-base font-semibold'>
        Estadísticas del periodo
      </h2>
      <div className='grid gap-3 p-4 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-3'>
        <p>Total vendido: {currencyFormat(total)}</p>
        <p className='font-semibold'>
          Total - Gastos:{" "}
          {currencyFormat((Math.round(total * 100) - variableCents) / 100)}
        </p>
        <p>Total de descuentos aplicados: {currencyFormat(totalDiscount)}</p>
        <p>Total de platillos expedidos: {dishesAttended}</p>
        <p>Propinas recibidas: {currencyFormat(totalPropine)}</p>
        <p>Venta promedio por mesa: {currencyFormat(averageTab)}</p>
        <p>Platillos promedio por mesa: {averageDishesTable}</p>
        <p>Mesas atendidas: {tablesAttended}</p>
        <p>Comensales atendidos: {dinersAttended}</p>
        <p>
          Comensales promedio por mesa:{" "}
          {averageDiners.toLocaleString("es-MX", { maximumFractionDigits: 2 })}
        </p>
        <p>Ventas por pedidos para llevar: {currencyFormat(salesForTravel)}</p>
        <p>Pedidos para llevar: {totalTravel}</p>
      </div>
    </section>
  );
};

export default PanelStatisticsFinancial;
