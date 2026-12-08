import type { TResponseOrders } from "@/types/menu.types";
import { isVisibleToKitchen } from "@/utils/kitchenOrder";
import { groupOrderDishes } from "@/utils/groupOrderDishes";

export default function OrderDishSummary({
  dishes,
  kitchen,
}: {
  dishes?: TResponseOrders["dishesDescription"];
  kitchen?: { type?: string };
}) {
  const matching = kitchen
    ? dishes?.filter((dish) => isVisibleToKitchen(dish, kitchen.type))
    : dishes;
  const rows = groupOrderDishes(matching, !!kitchen);
  if (!rows.length) return null;

  return (
    <table
      aria-label='Platillos por estado'
      className='w-full font-secondary text-sm'
    >
      <thead>
        <tr className='border-b border-neutral-200'>
          <th scope='col' className='p-2 text-left'>
            Platillo
          </th>
          <th scope='col' className='p-2 text-right'>
            Pendientes
          </th>
          {kitchen && (
            <th scope='col' className='p-2 text-right'>
              En preparación
            </th>
          )}
          <th scope='col' className='p-2 text-right'>
            Listos
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className='border-b border-neutral-100'>
            <th scope='row' className='p-2 text-left font-normal'>
              {row.name}
              {row.notes && (
                <p className='mt-1 whitespace-pre-wrap break-words font-semibold'>
                  Nota: {row.notes}
                </p>
              )}
            </th>
            <td className='p-2 text-right tabular-nums'>
              {kitchen ? row.pending - row.preparing : row.pending}
            </td>
            {kitchen && (
              <td className='p-2 text-right tabular-nums'>{row.preparing}</td>
            )}
            <td className='p-2 text-right tabular-nums'>{row.ready}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
