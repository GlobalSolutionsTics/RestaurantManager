import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { currencyFormat } from "@/utils/formats";
import { FinancialResponse, Order } from "../type";

type Props = {
  list: FinancialResponse[];
  onCheck: Function;
};
const TableDishes = ({ list, onCheck }: Props) => {
  const handleCheck = (data: Order) => {
    return onCheck(data);
  };
  return (
    <div>
      <div className='flex bg-slate-100 p-3 text-sm font-semibold text-slate-700'>
        <div className='basis-1/6'>Fecha</div>
        <div className='basis-1/6'>Mesa</div>
        <div className='basis-1/6'>Platillos</div>
        <div className='basis-1/6'>Total</div>
        <div className='basis-1/6'>Descuento</div>
        <div className='basis-1/6'>Propina</div>
      </div>
      <div className='flex flex-col overflow-y-auto max-h-[400px]'>
        {list.length > 0 &&
          list.map((itm) => (
            <div key={itm.date} className='w-full flex flex-col'>
              {itm?.data?.length > 0 && (
                <p className='sticky top-0 border-y border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700'>
                  {itm.date}
                </p>
              )}

              <div className='[&>*:nth-child(even)]:bg-slate-50'>
                {itm?.data?.map((dish) => {
                  const payment = dish.payment;
                  return (
                    <div
                      key={dish.uuid}
                      className='flex cursor-pointer px-3 py-2 text-sm hover:!bg-slate-100'
                      onClick={() => handleCheck(dish)}
                    >
                      <div className='basis-1/6'>{dish.createdAtTmp}</div>
                      <div className='basis-1/6'>
                        {dish.tableNumber === DEFAULT_TABLE_LLEVAR
                          ? "PARA LLEVAR"
                          : "MESA " + dish.tableNumber}
                      </div>
                      <div className='basis-1/6'>
                        {dish.dishesDescription.reduce(
                          (sum, line) => sum + line.number,
                          0,
                        )}
                      </div>
                      <div className='basis-1/6'>
                        {payment ? currencyFormat(payment.total) : "Pendiente"}
                      </div>
                      <div className='basis-1/6'>
                        {payment ? currencyFormat(payment.discount) : "—"}
                      </div>
                      <div className='basis-1/6'>
                        {payment ? currencyFormat(payment.propina) : "—"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default TableDishes;
