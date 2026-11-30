import type { StepType } from "@reactour/tour";
import type { Order } from "@/ui/financial/type";

export { CONTABILITY_TOUR_COOKIE } from "@/mvvm/tours/constants";
export const CONTABILITY_ORDERS_SELECTOR = '[data-contability-tour="orders"]';

export const contabilityTourSteps: StepType[] = [
  {
    selector: '[data-contability-tour="period"]',
    content:
      "Elige las fechas y pulsa Ver periodo para actualizar el reporte. Si dejas ambas fechas vacías, se consulta el día de hoy.",
  },
  {
    selector: '[data-contability-tour="statistics"]',
    content:
      "Consulta el total vendido, descuentos, propinas y platillos expedidos. También se muestran las mesas y comensales atendidos, sus promedios y las ventas y pedidos para llevar.",
  },
  {
    selector: CONTABILITY_ORDERS_SELECTOR,
    content:
      "Aquí aparecen las órdenes del periodo. Abre el detalle de una orden para consultar sus platillos y el pago.",
  },
  {
    selector: '[data-contability-tour="days"]',
    content:
      "Compara las ventas acumuladas por día de la semana dentro del periodo seleccionado.",
  },
  {
    selector: '[data-contability-tour="waiters"]',
    content:
      "Consulta el total vendido y las propinas recibidas por cada mesero.",
  },
  {
    selector: '[data-contability-tour="hours"]',
    content:
      "Consulta las ventas agrupadas por hora del día para identificar en qué horarios se concentra la venta.",
  },
  {
    selector: '[data-contability-tour="dishes"]',
    content:
      "Revisa qué platillos se vendieron, cuántas unidades salieron, su precio unitario y el importe acumulado.",
  },
];

const tacos = { id: "example-tacos", name: "Tacos", number: 1, price: 90 };
const agua = { id: "example-agua", name: "Agua fresca", number: 1, price: 35 };

export const exampleOrder: Order = {
  uuid: "contability-tour-example",
  tableNumber: 4,
  waiter: "",
  diners: 2,
  dishesDescription: [tacos, agua],
  dinersDivisionTotal: [
    { diner: 1, dishes: [tacos], total: 90 },
    { diner: 2, dishes: [agua], total: 35 },
  ],
  createdAtTmp: "2026/01/15 14:30:00",
  createdAtFullTm: "15/01/2026 14:30:00",
  createAtDay: 4,
  createAtHour: "14",
  payment: {
    subtotal: 125,
    total: 125,
    discount: 0,
    propina: 0,
    cortesia: 0,
    received: 150,
    change: 25,
    methods: [{ label: "Efectivo", amount: 125 }],
  },
};
