import { mockTourCookieFetch } from "../../helpers/mockTourCookieFetch";
import "@testing-library/jest-dom";
import OrderReviewTour from "@/components/orders/OrderReviewTour";
import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";

const store = configureStore({ reducer: { user: () => ({ uuid: "mesero" }) } });

function renderTour(variant: "finish" | "addition") {
  return render(
    <Provider store={store}>
      <h1 id='order-review-tour-title' data-review-tour='details'>
        Revisar orden
      </h1>
      <div data-review-tour='notes'>Notas</div>
      <div data-review-tour='dishes'>Platillos</div>
      <div data-review-tour='breakdown'>Desglosar platillos</div>
      <div data-review-tour='submit'>Enviar orden</div>
      <OrderReviewTour screen={variant} />
    </Provider>,
  );
}

let restoreFetch: () => void;

beforeEach(() => {
  restoreFetch = mockTourCookieFetch();
});

afterEach(() => {
  restoreFetch();
  for (const variant of ["finish", "addition"]) {
    document.cookie = `restaurant-review-tour-${variant}-mesero=; Max-Age=0; Path=/`;
  }
});

it.each(["finish", "addition"] as const)(
  "[OK] remembers completion and can restart the %s review tour",
  async (variant) => {
    const cookieName = `restaurant-review-tour-${variant}-mesero`;
    const firstStep =
      variant === "finish" ? /comprueba la mesa/i : /confirma la mesa/i;
    const first = renderTour(variant);
    expect(await screen.findByText(firstStep)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
    expect(document.cookie).not.toContain(cookieName);

    fireEvent.click(
      screen.getByRole("button", { name: "Abrir tour de ayuda" }),
    );
    await screen.findByText(firstStep);
    for (let step = 0; step < 4; step++) {
      fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Finalizar tour" }));
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Finalizar tour" }),
      ).toBeNull(),
    );
    expect(document.cookie).toContain(`${cookieName}=1`);

    first.unmount();
    renderTour(variant);
    expect(screen.queryByText(firstStep)).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Abrir tour de ayuda" }),
    );
    expect(await screen.findByText(firstStep)).toBeVisible();
    expect(document.cookie).not.toContain(cookieName);
  },
);
