import dayjs from "@lib/dayjs";
import { StatusEnum } from "@/enums/states.enum";
import type { FinancialDish, Order } from "@/ui/financial/type";
import type {
  DbFormatDate,
  RealtimeList,
  StoredFinancialDish,
  StoredFinancialOrder,
} from "./domain";
import { createPaymentCalculator } from "./paymentFactory";
import { toNumber } from "./numbers";

const timeZone = "America/Mexico_City";
export const parseReportDate = (value: unknown) => {
  if (typeof value !== "string" || !/^\d{4}([-\/])\d{2}\1\d{2}$/.test(value)) {
    return null;
  }
  const canonical = value.replace(/\//g, "-");
  const date = dayjs.utc(canonical);
  return date.isValid() && date.format("YYYY-MM-DD") === canonical
    ? date
    : null;
};

export const generateDates = (
  init: dayjs.Dayjs,
  end: dayjs.Dayjs,
): DbFormatDate[] => {
  const dates: DbFormatDate[] = [];
  // Iterate calendar days independently of server timezone and DST.
  for (let day = init; !day.isAfter(end); day = day.add(1, "day")) {
    dates.push({
      year: day.format("YYYY"),
      month: day.format("MM"),
      day: day.format("DD"),
      fullDate: day.format("YYYY/MM/DD"),
    });
  }
  return dates;
};

const normalizeDishes = (
  stored?: RealtimeList<StoredFinancialDish>,
): FinancialDish[] => {
  const dishes: FinancialDish[] = [];
  for (const dish of Object.values(stored ?? {})) {
    if (!dish) continue;
    dishes.push({
      id:
        dish.uuid ||
        JSON.stringify([dish.type, dish.name, toNumber(dish.price)]),
      name: dish.name,
      number: toNumber(dish.number),
      price: toNumber(dish.price),
    });
  }

  return dishes;
};

export const normalizeFinancialOrder = (
  order: StoredFinancialOrder,
  bucketDate: string,
): Order | null => {
  if (order.status !== StatusEnum.CLOSED) return null;

  const dishesDescription = normalizeDishes(order.dishesDescription);
  const diners = order.diners ?? 0;
  const dinersDivisionTotal = Object.values(order.dinersDivisionTotal ?? {})
    .flatMap((division) =>
      division
        ? [
            {
              diner: division.diner,
              dishes: normalizeDishes(division.dishes),
              total: division.total,
            },
          ]
        : [],
    )
    .sort((a, b) => a.diner - b.diner);

  const createdAt = order.creatAt && dayjs(order.creatAt).tz(timeZone);
  const validDate = createdAt && createdAt.isValid() ? createdAt : null;

  return {
    uuid: order.uuid,
    tableNumber: order.tableNumber,
    waiter: order.waiter,
    diners: Number.isSafeInteger(diners) && diners > 0 ? diners : null,
    dinersDivisionTotal,
    dishesDescription,
    createdAtTmp: validDate?.format("YYYY/MM/DD HH:mm:ss") ?? bucketDate,
    createAtHour: validDate?.format("HH") ?? "",
    createAtDay: dayjs.utc(bucketDate.replace(/\//g, "-")).day(),
    createdAtFullTm: validDate?.format("DD/MM/YYYY HH:mm:ss") ?? bucketDate,
    payment: createPaymentCalculator(order.version)(order, dishesDescription),
  };
};
