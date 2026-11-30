import { mockTourCookieFetch } from "../../../helpers/mockTourCookieFetch";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";
import RecipeBookPage from "@/pages/admin/recipe-book";
import { recipeBookService } from "@/services/recipeBook";
import { validateTokneService } from "@/services/auth";
import store from "@/store/store";
import { RECIPE_TOUR_COOKIE } from "@/tour/admin/recipe-book/constants";
import { TOKEN_ID } from "@/utils/strings";

jest.mock("next/router", () => {
  const router = { pathname: "/admin/recipe-book", push: jest.fn() };
  return { useRouter: () => router };
});
jest.mock("@/services/recipeBook", () => ({
  recipeBookService: {
    list: jest.fn(),
    inventory: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  },
}));
jest.mock("@/services/auth", () => ({ validateTokneService: jest.fn() }));

const service = jest.mocked(recipeBookService);
const tomato = { id: "tomato", name: "Tomate", measurement: "kg" };
const tourPath = "/admin/recipe-book";

function renderPage() {
  return render(
    <Provider store={store}>
      <RecipeBookPage />
    </Provider>,
  );
}

let restoreFetch: () => void;

beforeEach(() => {
  restoreFetch = mockTourCookieFetch();
  window.history.replaceState(null, "", tourPath);
  sessionStorage.setItem(
    TOKEN_ID,
    `header.${btoa(JSON.stringify({ type: "admin" }))}.signature`,
  );
  jest.mocked(validateTokneService).mockResolvedValue(true);
  service.list.mockResolvedValue([]);
  service.inventory.mockResolvedValue([tomato]);
});

afterEach(() => {
  restoreFetch();
  document.cookie = `${RECIPE_TOUR_COOKIE}=; Max-Age=0; Path=/`;
  document.cookie = `${RECIPE_TOUR_COOKIE}=; Max-Age=0; Path=${tourPath}`;
  window.history.replaceState(null, "", "/");
  sessionStorage.clear();
  jest.resetAllMocks();
});

it("[OK] walks through recipe creation, remembers completion and allows replay", async () => {
  const { unmount } = renderPage();
  await screen.findByText(/Escribe un nombre que te permita/);
  for (const instruction of [
    /Escribe las instrucciones/,
    /Busca y selecciona los productos/,
    /Pulsa Guardar receta/,
  ]) {
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByText(instruction)).toBeTruthy();
  }
  fireEvent.click(screen.getByRole("button", { name: "Finalizar tour" }));
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "Finalizar tour" })).toBeNull(),
  );
  expect(document.cookie).toContain(`${RECIPE_TOUR_COOKIE}=1`);
  expect(service.save).not.toHaveBeenCalled();
  unmount();
  window.history.replaceState(null, "", "/admin/inventory");
  expect(document.cookie).toContain(`${RECIPE_TOUR_COOKIE}=1`);
  window.history.replaceState(null, "", tourPath);

  renderPage();
  await screen.findByText("Aún no hay recetas guardadas.");
  fireEvent.click(
    screen.getByRole("button", { name: "Abrir tour del recetario" }),
  );
  await screen.findByText(/Escribe un nombre que te permita/);
  expect(document.cookie).not.toContain(RECIPE_TOUR_COOKIE);
});

it("[ERROR] reports when the browser rejects the completion cookie", async () => {
  restoreFetch();
  restoreFetch = mockTourCookieFetch({ rejectCookies: true });
  renderPage();
  await screen.findByText(/Escribe un nombre que te permita/);
  for (let step = 0; step < 3; step++) {
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Finalizar tour" }));
  await screen.findByText(/No se pudo guardar la finalización/);
  expect(screen.getByRole("button", { name: "Finalizar tour" })).toBeTruthy();
});

it("[ERROR] opens the tour again after it is closed early", async () => {
  const { unmount } = renderPage();
  await screen.findByText(/Escribe un nombre que te permita/);
  fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
  expect(document.cookie).not.toContain(RECIPE_TOUR_COOKIE);
  unmount();

  renderPage();
  await screen.findByText(/Escribe un nombre que te permita/);
});

it("[OK] creates, edits and deletes a recipe with an inventory product", async () => {
  document.cookie = `${RECIPE_TOUR_COOKIE}=1; Path=/`;
  service.save.mockImplementation(async ({ ingredientIds, ...recipe }) => ({
    ...recipe,
    ingredients: ingredientIds.map(() => tomato),
  }));
  service.remove.mockImplementation(async (id) => ({ id }));

  renderPage();
  await screen.findByText("Aún no hay recetas guardadas.");
  fireEvent.click(screen.getByRole("button", { name: "Nueva receta" }));
  fireEvent.change(
    screen.getByRole("textbox", { name: "Nombre de la receta" }),
    { target: { value: "Salsa" } },
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Paso 1" }), {
    target: { value: "Cortar" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Agregar paso" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Paso 2" }), {
    target: { value: "Mezclar" },
  });
  fireEvent.mouseDown(
    screen.getByRole("combobox", { name: "Formato del paso 2" }),
  );
  fireEvent.click(screen.getByRole("option", { name: "Negrita" }));

  const search = screen.getByRole("combobox", { name: "Buscar productos" });
  await waitFor(() =>
    expect((search as HTMLInputElement).disabled).toBe(false),
  );
  fireEvent.change(search, { target: { value: "Tomate" } });
  fireEvent.click(await screen.findByRole("option", { name: "Tomate (kg)" }));
  fireEvent.click(screen.getByRole("button", { name: "Guardar receta" }));
  await screen.findByText("Salsa");
  const [input, editing] = service.save.mock.calls[0];
  expect(editing).toBe(false);
  expect(input).toMatchObject({
    ingredientIds: ["tomato"],
    steps: [
      { text: "Cortar", format: "normal" },
      { text: "Mezclar", format: "bold" },
    ],
  });

  fireEvent.click(screen.getByRole("button", { name: "Editar Salsa" }));
  fireEvent.change(
    screen.getByRole("textbox", { name: "Nombre de la receta" }),
    { target: { value: "Salsa de tomate" } },
  );
  await screen.findByText("Tomate (kg)");
  const save = screen.getByRole("button", { name: "Guardar receta" });
  await waitFor(() => expect((save as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(save);
  await screen.findByText("Salsa de tomate");
  expect(service.save).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: input.id }),
    true,
  );

  fireEvent.click(
    screen.getByRole("button", { name: "Eliminar Salsa de tomate" }),
  );
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: "Eliminar receta",
    }),
  );
  await screen.findByText("Aún no hay recetas guardadas.");
  expect(service.remove).toHaveBeenCalledWith(input.id);
});
