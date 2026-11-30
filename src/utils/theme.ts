export const THEME_MODE_KEY = "restaurant-theme-mode";

export const applyThemeMode = (mode?: string) => {
  if (typeof document === "undefined") return;

  const theme = mode === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  window.localStorage.setItem(THEME_MODE_KEY, theme);
};
