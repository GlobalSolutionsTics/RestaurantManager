import { mockTourCookieFetch } from "../../../helpers/mockTourCookieFetch";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import ContabilityPage from "@/pages/admin/contability";
import { getFinancialServices } from "@/services/finance";
import type { FinancialResponse } from "@/ui/financial/type";
import { CONTABILITY_TOUR_COOKIE } from "@/tour/admin/contability/constants";
import { TOKEN_ID } from "@/utils/strings";

jest.mock("next/router", () => ({
  useRouter: () => ({ pathname: "/admin/contability", push: jest.fn() }),
}));
jest.mock("@/pages/admin/components/menu", () => () => null);
jest.mock("@/pages/admin/components/protectPage", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("@/components/waiter/WaiterName", () => () => null);
jest.mock("@mui/x-date-pickers", () => ({ DatePicker: () => null }));
jest.mock("@/services/finance", () => ({ getFinancialServices: jest.fn() }));

const mockedService = jest.mocked(getFinancialServices);

const report: FinancialResponse[] = [
  {
    date: "2026/11/23",
    data: [
      {
        uuid: "mixed",
        tableNumber: 2,
        waiter: "waiter",
        diners: 2,
        dinersDivisionTotal: [],
        dishesDescription: [],
        createdAtTmp: "2026/11/23 20:33:42",
        createdAtFullTm: "23/11/2026 20:33:42",
        createAtDay: 1,
        createAtHour: "20",
        payment: {
          total: 598,
          subtotal: 544,
          propina: 54,
          discount: 0,
          cortesia: 0,
          received: 637,
          change: 39,
          methods: [],
        },
      },
    ],
  },
];

let restoreFetch: () => void;

beforeEach(() => {
  restoreFetch = mockTourCookieFetch();
  window.history.replaceState(null, "", "/admin/contability");
});

afterEach(() => {
  restoreFetch();
  document.cookie = `${CONTABILITY_TOUR_COOKIE}=; Max-Age=0; Path=/`;
  window.history.replaceState(null, "", "/");
  mockedService.mockReset();
  sessionStorage.clear();
});

it("keeps the newest period when the initial request finishes later", async () => {
  document.cookie = `${CONTABILITY_TOUR_COOKIE}=1; Path=/`;
  sessionStorage.setItem(TOKEN_ID, "token");
  let resolveFirst: (value: FinancialResponse[]) => void = () => {};
  mockedService
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFirst = resolve;
        }),
    )
    .mockResolvedValueOnce(report)
    .mockResolvedValueOnce([]);

  render(<ContabilityPage />);
  fireEvent.click(screen.getByRole("button", { name: "Ver periodo" }));
  expect(mockedService.mock.calls[0][3].aborted).toBe(true);

  await screen.findByText(/Total vendido:.*598/);
  await act(async () => resolveFirst([]));
  expect(screen.getByText(/Total vendido:.*598/)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Ver periodo" }));
  await screen.findByText(/Total vendido:.*\$0\.00/);
  expect(screen.queryByText(/Total vendido:.*598/)).toBeNull();
});

it("[OK] explains the report, previews a sample order and remembers completion", async () => {
  const { unmount } = render(<ContabilityPage />);
  await screen.findByText(/Elige las fechas/);
  for (const explanation of [
    /Elige las fechas/,
    /Consulta el total vendido/,
    /Aquí aparecen las órdenes/,
    /Compara las ventas acumuladas/,
    /propinas recibidas por cada mesero/,
    /agrupadas por hora/,
    /cuántas unidades salieron/,
  ]) {
    expect(screen.getByText(explanation)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  }

  const detail = screen.getByRole("region", {
    name: "Detalle de la orden de ejemplo",
  });
  expect(
    screen.getByRole("heading", { name: "División de la cuenta" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Detalles de pago" }),
  ).toBeTruthy();
  expect(document.cookie).not.toContain(CONTABILITY_TOUR_COOKIE);
  const finish = screen.getByRole("button", { name: "Finalizar tour" });
  expect(detail.contains(finish)).toBe(false);
  fireEvent.click(finish);
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "Finalizar tour" })).toBeNull(),
  );
  expect(document.cookie).toContain(`${CONTABILITY_TOUR_COOKIE}=1`);
  unmount();

  render(<ContabilityPage />);
  expect(screen.queryByText(/Elige las fechas/)).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "Abrir tour de contabilidad" }),
  );
  await screen.findByText(/Elige las fechas/);
  fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Abrir tour de contabilidad" }),
  );
  await screen.findByText(/Elige las fechas/);
});

it("[ERROR] shows the tour again after it is closed without finishing", async () => {
  const { unmount } = render(<ContabilityPage />);
  await screen.findByText(/Elige las fechas/);
  fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
  expect(document.cookie).not.toContain(CONTABILITY_TOUR_COOKIE);
  unmount();

  render(<ContabilityPage />);
  await screen.findByText(/Elige las fechas/);
});
