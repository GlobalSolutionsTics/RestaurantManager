import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import ExpensesPage from "@/pages/admin/expenses";
import { expenseRecords } from "@/services/expenseRecords";
import { validateTokneService } from "@/services/auth";
import store from "@/store/store";
import { TOKEN_ID } from "@/utils/strings";
import dayjs from "@lib/dayjs";

jest.mock("next/router", () => {
  const router = { pathname: "/admin/expenses", push: jest.fn() };
  return { useRouter: () => router };
});
jest.mock("@/services/auth", () => ({ validateTokneService: jest.fn() }));
jest.mock("@/services/expenseRecords", () => ({
  expenseRecords: { list: jest.fn(), save: jest.fn(), remove: jest.fn() },
}));

beforeEach(() => {
  sessionStorage.setItem(
    TOKEN_ID,
    `header.${btoa(JSON.stringify({ type: "admin" }))}.signature`,
  );
  jest.mocked(validateTokneService).mockResolvedValue(true);
  jest.mocked(expenseRecords.list).mockResolvedValue([]);
  jest.mocked(expenseRecords.save).mockImplementation(async (value) => value);
  jest.mocked(expenseRecords.remove).mockImplementation(async (id) => ({ id }));
});

afterEach(() => {
  sessionStorage.clear();
  jest.clearAllMocks();
});

it("[OK] manages variable expenses and recalculates the chart for the selected day", async () => {
  render(
    <Provider store={store}>
      <ExpensesPage />
    </Provider>,
  );
  await screen.findByText("Aún no hay gastos fijos registrados.");
  fireEvent.click(screen.getByRole("tab", { name: "Gastos variables" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Agregar gasto variable" }),
  );
  const dialog = within(screen.getByRole("dialog"));
  const date = dayjs().tz().format("YYYY-MM-DD");
  expect(dialog.getByLabelText(/Fecha del gasto/)).toHaveValue(date);
  fireEvent.change(dialog.getByLabelText(/Nombre del gasto/), {
    target: { value: "Gas" },
  });
  fireEvent.change(dialog.getByLabelText(/Monto total/), {
    target: { value: "50.25" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "Guardar gasto" }));
  await screen.findByRole("heading", { name: "Gas" });
  expect(screen.getByRole("img", { name: /variables \$50.25/ })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Editar Gas" }));
  fireEvent.change(screen.getByLabelText(/Monto total/), {
    target: { value: "35" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Guardar gasto" }));
  await screen.findByRole("img", { name: /variables \$35.00/ });
  expect(expenseRecords.save).toHaveBeenLastCalledWith(
    expect.objectContaining({ cents: 3500 }),
    true,
  );
  fireEvent.change(screen.getByLabelText("Fecha de consulta"), {
    target: { value: dayjs(date).add(1, "day").format("YYYY-MM-DD") },
  });
  expect(
    screen.getByRole("img", { name: "Sin importe para la fecha seleccionada" }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Eliminar Gas" }));
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: "Eliminar gasto",
    }),
  );
  await screen.findByText("Aún no hay gastos variables registrados.");
  expect(expenseRecords.remove).toHaveBeenCalledTimes(1);
});

it("[OK] records youth payroll at zero with an editable schedule", async () => {
  render(
    <Provider store={store}>
      <ExpensesPage />
    </Provider>,
  );
  await screen.findByText("Aún no hay gastos fijos registrados.");
  fireEvent.click(screen.getByRole("button", { name: "Agregar gasto fijo" }));
  fireEvent.change(screen.getByLabelText(/Nombre del trabajador/), {
    target: { value: "Ana" },
  });
  const amount = screen.getByLabelText(/Monto por periodo/);
  expect(amount).toBeEnabled();
  fireEvent.click(
    screen.getByRole("checkbox", { name: /Jóvenes Construyendo/ }),
  );
  expect(amount).toBeDisabled();
  expect(amount).toHaveValue(0);
  fireEvent.mouseDown(screen.getByRole("combobox", { name: "Frecuencia" }));
  fireEvent.click(screen.getByRole("option", { name: "Quincenal" }));
  fireEvent.click(screen.getByRole("button", { name: "Guardar gasto" }));
  await screen.findByRole("heading", { name: "Ana" });
  expect(expenseRecords.save).toHaveBeenCalledWith(
    expect.objectContaining({
      kind: "payroll",
      youthProgram: true,
      cents: 0,
      frequency: "biweekly",
    }),
    false,
  );
});
