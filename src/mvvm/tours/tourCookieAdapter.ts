import { CONTABILITY_TOUR_COOKIE, RECIPE_TOUR_COOKIE } from "./constants";

export class TourCookieAdapter {
  static allows(name: unknown): name is string {
    return (
      typeof name === "string" &&
      (name === RECIPE_TOUR_COOKIE ||
        name === CONTABILITY_TOUR_COOKIE ||
        /^restaurant-review-tour-(finish|addition)-[a-zA-Z0-9%!'()*_.~-]{1,150}$/.test(
          name,
        ))
    );
  }
}
