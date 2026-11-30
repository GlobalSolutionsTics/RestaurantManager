import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";
import { Order } from "../type";
import { currencyFormat } from "@/utils/formats";

type Props = {
  order?: Order;
};
export const TicketCheck = ({ order }: Props) => {
  if (!order) return <></>;

  const { payment } = order;
  return (
    <div className='space-y-4 text-sm text-slate-900'>
      <section className='space-y-1 rounded-2xl border border-slate-200 bg-white p-4'>
        <div>
          Mesa atendida:{" "}
          {order.tableNumber === DEFAULT_TABLE_LLEVAR
            ? "PARA LLEVAR"
            : order.tableNumber}
        </div>
        <div>Fecha y hora del servicio: {order.createdAtFullTm}</div>
        <div>
          Platillos ordenados:{" "}
          {order.dishesDescription.reduce((sum, dish) => sum + dish.number, 0)}
        </div>
        <div>Comensales: {order.diners ?? "Sin registro"}</div>
      </section>
      <section className='overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4'>
        <h3 className='mb-2 font-semibold'>Platillos pedidos</h3>
        {order.dishesDescription.length === 0 ? (
          <p>Sin detalle de platillos.</p>
        ) : (
          <table className='w-full text-left [&_td]:p-1 [&_th]:p-1'>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Unidades</th>
                <th>Precio U</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.dishesDescription.map((dish, index) => {
                return (
                  <tr
                    key={`${dish.id}-${index}`}
                    className={
                      dish.number === 0 ? "!bg-danger !text-white" : ""
                    }
                  >
                    <td>{dish.name}</td>
                    <td>{dish.number}</td>
                    <td>{currencyFormat(dish.price)}</td>
                    <td>{currencyFormat(dish.price * dish.number)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
      {order.dinersDivisionTotal.length > 0 && (
        <section className='space-y-3 rounded-2xl border border-slate-200 bg-white p-4'>
          <h3 className='font-semibold'>División de la cuenta</h3>
          {order.dinersDivisionTotal.map(({ diner, dishes, total }) => (
            <div key={diner} className='rounded-xl bg-slate-50 p-3'>
              <h4 className='flex justify-between gap-2 font-medium'>
                <span>Comensal {diner}</span>
                <span>{currencyFormat(total)}</span>
              </h4>
              <ul className='mt-1 space-y-1 text-slate-600'>
                {dishes.map((dish, index) => (
                  <li
                    key={`${dish.id}-${index}`}
                    className='flex justify-between gap-2'
                  >
                    <span>
                      {dish.number} × {dish.name}
                    </span>
                    <span>{currencyFormat(dish.price * dish.number)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <section className='space-y-1 rounded-2xl border border-slate-200 bg-white p-4'>
        <h3 className='mb-2 font-semibold'>Detalles de pago</h3>
        {payment ? (
          <>
            {payment.methods.map(({ label, amount }) => (
              <div key={label}>
                {label}
                {amount !== undefined && `: ${currencyFormat(amount)}`}
              </div>
            ))}
            <div>Subtotal: {currencyFormat(payment.subtotal)}</div>
            <div>Descuento: {currencyFormat(payment.discount)}</div>
            <div>Propina: {currencyFormat(payment.propina)}</div>
            {payment.cortesia !== 0 && (
              <div>Cortesía: {currencyFormat(payment.cortesia)}</div>
            )}
            <div>Total: {currencyFormat(payment.total)}</div>
            <div>Importe recibido: {currencyFormat(payment.received)}</div>
            <div>Cambio: {currencyFormat(payment.change)}</div>
          </>
        ) : (
          <div>Pago pendiente</div>
        )}
      </section>
    </div>
  );
};
