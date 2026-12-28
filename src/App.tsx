import { useMemo, useState } from "react";
import type { PaletteMode } from "@mui/material";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { BrowserRouter } from "react-router-dom";
import { useAppVM } from "@/libs/damap";
import DASnackbar from "@damap/components/base/DASnackbar";
import { useBindSnackbar } from "@damap/app/vm/appVMRegistry";
import { createAppTheme } from "@/theme/AppTheme";
import AppRoutes from "@/app/AppRoutes";
import type AppVM from "@/vm/AppVM";

const THEME_KEY = "damap-app-theme";

function getInitialMode(): PaletteMode {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark" : "light";
}

export default function App() {
    const appVM = useAppVM<AppVM>();
    const snackbarRef = useBindSnackbar();
    const [mode, setMode] = useState<PaletteMode>(getInitialMode);
    const theme = useMemo(() => createAppTheme(mode), [mode]);

    const toggleMode = () => {
        const next: PaletteMode = mode === "light" ? "dark" : "light";
        setMode(next);
        localStorage.setItem(THEME_KEY, next);
        appVM.showSnackbar(`Switched to ${next} mode`, "info", 2000);
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <AppRoutes toggleMode={toggleMode} />
            </BrowserRouter>
            <DASnackbar ref={snackbarRef} />
        </ThemeProvider>
    );
}
