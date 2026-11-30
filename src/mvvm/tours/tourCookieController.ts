import {
  CONTABILITY_TOUR_COOKIE,
  RECIPE_TOUR_COOKIE,
  TOUR_MAX_AGE,
} from "./constants";

export class TourCookieController {
  static headers(name: string, completed: boolean, secure: boolean) {
    const attributes = `HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
    const headers = [
      `${name}=${completed ? "1" : ""}; Max-Age=${
        completed ? TOUR_MAX_AGE : 0
      }; Path=/; ${attributes}`,
    ];
    if (!completed && name === CONTABILITY_TOUR_COOKIE) {
      headers.push(
        `${name}=; Max-Age=0; Path=/admin/contability; ${attributes}`,
      );
    }
    if (!completed && name === RECIPE_TOUR_COOKIE) {
      headers.push(
        `${name}=; Max-Age=0; Path=/admin/recipe-book; ${attributes}`,
      );
    }
    return headers;
  }
}
