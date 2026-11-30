/** @jest-environment-options {"customExportConditions":["node","node-addons"]} */

import "@testing-library/jest-dom";
import PrintOrderPage from "@/pages/admin/orders/[id]/print";
import { validateTokneService } from "@/services/auth";
import { listClientService } from "@/services/client";
import { editPaymentInformationServiceV2 } from "@/services/order";
import store from "@/store/store";
import { TOKEN_ID } from "@/utils/strings";
import { getAuth } from "firebase/auth";
import { onValue, ref, type DataSnapshot } from "firebase/database";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";

const mockPrint = jest.fn();
jest.mock("react-to-print", () => ({
  useReactToPrint:
    ({ content }: { content: () => HTMLElement | null }) =>
    () =>
      mockPrint(content()),
}));
jest.mock("next/router", () => {
  const router = {
    pathname: "/admin/orders/[id]/print",
    query: { id: "order-id" },
    isReady: true,
    push: jest.fn(),
  };
  return { useRouter: () => router };
});
jest.mock("@/services/auth", () => ({ validateTokneService: jest.fn() }));
jest.mock("@/services/client", () => ({ listClientService: jest.fn() }));
jest.mock("@/services/order", () => ({
  editPaymentInformationServiceV2: jest.fn(),
}));
jest.mock("@firebase/config", () => ({ realtimeDB: {} }));
jest.mock("firebase/auth", () => ({
  getAuth: jest.fn(),
  signInAnonymously: jest.fn(),
}));
jest.mock("firebase/database", () => ({ onValue: jest.fn(), ref: jest.fn() }));

const order = {
  uuid: "order-id",
  name: "",
  tableNumber: 5,
  creatAt: "2026-11-30T12:00:00Z",
  dishesDescription: [{ name: "Tostada", price: 50, number: 1, type: "food" }],
};
const client = {
  uuid: "client",
  name: "Ana Test",
  adress: "Dirección",
  phone: 12345,
};

function renderPage(role = "admin") {
  const token = `header.${btoa(
    JSON.stringify({ type: role, uuid: "user", name: "User" }),
  )}.signature`;
  sessionStorage.setItem(TOKEN_ID, token);
  return render(
    <Provider store={store}>
      <PrintOrderPage />
    </Provider>,
  );
}

function emit(value: unknown) {
  const receive = jest.mocked(onValue).mock.calls[0][1];
  act(() => receive({ val: () => value } as DataSnapshot));
}

beforeEach(() => {
  jest.resetAllMocks();
  jest
    .mocked(getAuth)
    .mockReturnValue({ currentUser: null } as ReturnType<typeof getAuth>);
  jest.mocked(validateTokneService).mockResolvedValue(true);
  jest.mocked(listClientService).mockResolvedValue([client]);
});
afterEach(() => sessionStorage.clear());

it("[OK] previews the selected client, saves a confirmed payment, and prints only the receipt", async () => {
  const unsubscribe = jest.fn();
  jest.mocked(onValue).mockReturnValue(unsubscribe);
  jest
    .mocked(editPaymentInformationServiceV2)
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  const view = renderPage();
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  expect(ref).toHaveBeenCalledWith(
    expect.anything(),
    expect.stringMatching(/\/order-id$/),
  );
  emit(order);

  expect(screen.getByRole("button", { name: "Guardar pago" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Imprimir" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Cliente" }));
  fireEvent.mouseDown(await screen.findByRole("combobox", { name: "Cliente" }));
  fireEvent.click(screen.getByRole("option", { name: /Ana Test/ }));
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  await screen.findByRole("region", { name: "Vista previa del ticket" });
  const preview = screen.getByRole("region", {
    name: "Vista previa del ticket",
  });
  expect(within(preview).getByText("Ana Test")).toBeVisible();

  fireEvent.change(
    screen.getByRole("spinbutton", { name: "Pago en efectivo" }),
    { target: { value: 60 } },
  );
  emit({
    ...order,
    dishesDescription: [{ ...order.dishesDescription[0], price: 65 }],
  });
  expect(screen.getByRole("button", { name: "Guardar pago" })).toBeDisabled();
  fireEvent.change(
    screen.getByRole("spinbutton", { name: "Pago en efectivo" }),
    { target: { value: 70 } },
  );
  fireEvent.click(screen.getByRole("button", { name: "Guardar pago" }));
  expect(editPaymentInformationServiceV2).not.toHaveBeenCalled();
  const dialog = screen.getByRole("dialog", { name: "¿Guardar el pago?" });
  fireEvent.click(
    within(dialog).getByRole("button", { name: "Confirmar pago" }),
  );
  await within(dialog).findByText(/No se pudo guardar el pago/);
  fireEvent.click(
    within(dialog).getByRole("button", { name: "Confirmar pago" }),
  );
  await screen.findByText("Pago registrado.");
  const print = await screen.findByRole("button", { name: "Imprimir" });
  expect(print).toBeDisabled();
  fireEvent.click(print);
  expect(mockPrint).not.toHaveBeenCalled();
  const payment = jest.mocked(editPaymentInformationServiceV2).mock.calls[1][2];
  expect(payment).toMatchObject({
    subtotal: 65,
    total: 65,
    efective: 70,
    cambio: 5,
    version: 2,
  });
  emit({
    ...order,
    dishesDescription: [{ ...order.dishesDescription[0], price: 65 }],
    payment,
  });
  expect(within(preview).getByText("INFORMACIÓN DE PAGO")).toBeVisible();
  fireEvent.click(await screen.findByRole("button", { name: "Imprimir" }));
  expect(mockPrint.mock.calls[0][0]).toHaveTextContent("Ana Test");
  expect(mockPrint.mock.calls[0][0]).not.toHaveTextContent(
    "Vista previa del ticket",
  );
  expect(onValue).toHaveBeenCalledTimes(1);
  view.unmount();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it("[ERROR] shows a missing order and keeps the return path for cashier sessions", async () => {
  renderPage("caja");
  await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
  emit(null);
  expect(screen.getByText("No encontramos esta orden.")).toBeVisible();
  expect(
    screen.getByRole("link", { name: "Volver a órdenes" }),
  ).toHaveAttribute("href", "/casher/orders");
});

it.each([888, "888"])(
  "[OK] prints a matching final amount and words after the payment breakdown (%s)",
  async (total) => {
    renderPage();
    await waitFor(() => expect(onValue).toHaveBeenCalledTimes(1));
    emit({
      ...order,
      dishesDescription: [
        { ...order.dishesDescription[0], name: "Platillos", price: 788 },
      ],
      payment: {
        subtotal: 788,
        total,
        propina: 100,
        total_payed: 1000,
        cambio: 112,
        efective: 500,
        tdc: 200,
        tdd: 300,
        vales: 0,
      },
    });
    expect(screen.getByRole("button", { name: "Imprimir" })).toBeEnabled();
    const preview = screen.getByRole("region", {
      name: "Vista previa del ticket",
    });
    const receipt = within(preview);
    expect(
      receipt.getByText("Subtotal de platillos:").closest("tr"),
    ).toHaveTextContent("$788.00");
    expect(receipt.getByText("Total:").parentElement).toHaveTextContent(
      "$888.00",
    );
    expect(receipt.getByText("Cambio:").closest("tr")).toHaveTextContent(
      "$112.00",
    );
    expect(preview).toHaveTextContent(
      /INFORMACIÓN DE PAGO.*DESGLOSE DE PAGOS.*Total:\s*\$888\.00\s*Ochocientos ochenta y ocho pesos/,
    );
  },
);
