import "@/styles/setup.css";
import "dayjs/locale/es";
import type { AppProps } from "next/app";
import { Provider } from "react-redux";
import store from "@/store/store";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { esES } from "@mui/x-date-pickers/locales";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import { listConfigurationService } from "@/services/config";
import { TOKEN_ID } from "@/utils/strings";
import { applyThemeMode, THEME_MODE_KEY } from "@/utils/theme";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const loadedToken = useRef<string | null>(null);

  useEffect(() => {
    const loadTheme = async () => {
      const token = sessionStorage.getItem(TOKEN_ID);
      if (!token) {
        loadedToken.current = null;
        applyThemeMode("light");
        window.localStorage.removeItem(THEME_MODE_KEY);
        return;
      }
      if (loadedToken.current === token) return;

      loadedToken.current = token;
      const cachedMode = window.localStorage.getItem(THEME_MODE_KEY);
      if (cachedMode) applyThemeMode(cachedMode);

      const configuration = await listConfigurationService(token);
      if (loadedToken.current === token && configuration) {
        applyThemeMode(configuration.mode);
      }
    };

    void loadTheme();
    router.events.on("routeChangeComplete", loadTheme);
    return () => {
      router.events.off("routeChangeComplete", loadTheme);
    };
  }, [router.events]);

  return (
    <Provider store={store}>
      <LocalizationProvider
        dateAdapter={AdapterDayjs}
        adapterLocale='es'
        localeText={
          esES.components.MuiLocalizationProvider.defaultProps.localeText
        }
      >
        <Component {...pageProps} />
      </LocalizationProvider>
    </Provider>
  );
}
