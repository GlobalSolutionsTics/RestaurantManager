import { PeriodExpenses } from "@/ui/financial/components/PeriodExpenses";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import dayjs from "@lib/dayjs";
import { getFinancialServices } from "@/services/finance";
import PanelStatisticsFinancial from "@/ui/financial/components/panelStatistics";
import { TicketCheck } from "@/ui/financial/components/ticketCheck";
import { TicketModalCheck } from "@/ui/financial/components/ticketModalCheck";
import { useContability } from "@/ui/financial/hooks/useContability";
import type { Order } from "@/ui/financial/type";
import { TOKEN_ID } from "@/utils/strings";
import { DEFAULT_TABLE_LLEVAR } from "@/utils/constants";

jest.mock("@/services/finance", () => ({ getFinancialServices: jest.fn() }));

const order: Order = {
  uuid: "order",
  tableNumber: 2,
  waiter: "waiter",
  diners: 3,
  dinersDivisionTotal: [
    {
      diner: 1,
      dishes: [{ id: "soup", name: "Sopa", number: 1, price: 100 }],
      total: 100,
    },
  ],
  dishesDescription: [],
  createdAtTmp: "",
  createAtHour: "20",
  createAtDay: 1,
  createdAtFullTm: "23/11/2026 20:33:42",
  payment: {
    subtotal: 544,
    total: 598,
    propina: 54,
    discount: 0,
    cortesia: 0,
    received: 637,
    change: 39,
    methods: [{ label: "Efectivo", amount: 310 }],
  },
};

afterEach(() => {
  jest.clearAllMocks();
  sessionStorage.clear();
});

it("[OK] loads today's report on mount and again after both dates are cleared", async () => {
  sessionStorage.setItem(TOKEN_ID, "token");
  const service = jest.mocked(getFinancialServices).mockResolvedValue([]);
  const today = dayjs().tz().format("YYYY/MM/DD");
  const { result } = renderHook(useContability);
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(service).toHaveBeenLastCalledWith(
    "token",
    today,
    today,
    expect.any(AbortSignal),
  );

  act(() => {
    result.current.setInitialDate(dayjs("2026-11-23"));
    result.current.setFinishDate(dayjs("2026-11-24"));
  });
  act(() => result.current.search());
  expect(service).toHaveBeenLastCalledWith(
    "token",
    "2026/11/23",
    "2026/11/24",
    expect.any(AbortSignal),
  );

  act(() => {
    result.current.setInitialDate(null);
    result.current.setFinishDate(null);
  });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(service).toHaveBeenLastCalledWith(
    "token",
    today,
    today,
    expect.any(AbortSignal),
  );
});

it("[OK] shows diner allocations and normalized payment in the order drawer", () => {
  const close = jest.fn();
  render(
    <TicketModalCheck isOpen onClose={close}>
      <TicketCheck order={order} />
    </TicketModalCheck>,
  );
  expect(
    screen.getByRole("dialog", { name: "Detalle de la orden" }),
  ).toBeTruthy();
  expect(screen.getByText("Comensales: 3")).toBeTruthy();
  expect(screen.getByText("Comensal 1")).toBeTruthy();
  expect(screen.getByText("1 × Sopa")).toBeTruthy();
  expect(screen.getByText(/Total:.*598/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cerrar detalle" }));
  expect(close).toHaveBeenCalledTimes(1);
});

it("[OK] averages recorded dine-in counts and includes all known diners in the period total", () => {
  render(
    <PanelStatisticsFinancial
      list={[
        {
          date: "2026/11/23",
          data: [
            order,
            { ...order, uuid: "second", diners: 2 },
            { ...order, uuid: "legacy", diners: null },
            {
              ...order,
              uuid: "takeout",
              diners: 1,
              tableNumber: DEFAULT_TABLE_LLEVAR,
            },
          ],
        },
      ]}
    />,
  );
  expect(screen.getByText("Comensales atendidos: 6")).toBeTruthy();
  expect(screen.getByText("Comensales promedio por mesa: 2.5")).toBeTruthy();
});

it("[OK] deducts variable expenses only and shows both kinds in the period detail", () => {
  const list = [
    {
      date: "2026/11/23",
      data: [order],
      expenses: [
        { id: "rent", name: "Rent", kind: "fixed" as const, cents: 10000 },
        { id: "gas", name: "Gas", kind: "variable" as const, cents: 4025 },
      ],
    },
  ];
  render(
    <>
      <PanelStatisticsFinancial list={list} />
      <PeriodExpenses list={list} />
    </>,
  );
  expect(screen.getByText("Total - Gastos: $557.75")).toBeTruthy();
  expect(screen.getByRole("row", { name: /Rent Fijo \$100.00/ })).toBeTruthy();
  expect(
    screen.getByRole("row", { name: /Gas Variable \$40.25/ }),
  ).toBeTruthy();
});
