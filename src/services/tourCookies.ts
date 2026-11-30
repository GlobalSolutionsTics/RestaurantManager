async function request(tour: string, method: "GET" | "POST" | "DELETE") {
  const response = await fetch(
    `/api/tours/v1?tour=${encodeURIComponent(tour)}`,
    {
      method,
      headers:
        method === "GET" ? undefined : { "content-type": "application/json" },
      cache: "no-store",
      credentials: "same-origin",
    },
  );
  if (!response.ok)
    throw new Error("No se pudo actualizar el estado del tour.");
  return response;
}

export async function isTourCompleted(tour: string) {
  const response = await request(tour, "GET");
  const { completed } = await response.json();
  return completed === true;
}

export async function completeTour(tour: string) {
  await request(tour, "POST");
  if (!(await isTourCompleted(tour)))
    throw new Error("La cookie del tour no está disponible.");
}

export async function resetTour(tour: string) {
  await request(tour, "DELETE");
}
