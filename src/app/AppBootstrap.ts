// src/app/AppBootstrap.ts
import { initDamap, isLocalAuthMode } from "@damap/config";
import { snackbarRef } from "@damap/utils/snackbarRef";
import { initMapApi } from "@damap/api/mapApiInstance";
import { registerAppVM } from "@damap/app/vm/appVMRegistry";
import AdminPortalVM from "@damap/app/admin/AdminPortalVM";
import EnvHelper from "@damap/utils/helpers/envHelper";
import AppVM from "@/vm/AppVM";

const isDev = import.meta.env.DEV;

export const appName =
    EnvHelper.trimEnv(import.meta.env.VITE_APP_NAME) || "DAMap Application";
export const appSubtitle =
    EnvHelper.trimEnv(import.meta.env.VITE_APP_SUBTITLE) || "Application Boilerplate";

const logoUrl = EnvHelper.trimEnv(import.meta.env.VITE_APP_LOGO_URL);

const authenticationMode =
    isDev && EnvHelper.trimEnv(import.meta.env.VITE_AUTH_MODE) === "local"
        ? "local" : "server";

const mapPort = isDev
    ? EnvHelper.trimEnv(import.meta.env.VITE_MAP_PORT) ||
      EnvHelper.trimEnv(import.meta.env.VITE_APP_PORT)
    : undefined;

const appPort = isDev
    ? EnvHelper.trimEnv(import.meta.env.VITE_APP_PORT) ||
      EnvHelper.trimEnv(import.meta.env.VITE_MAP_PORT)
    : undefined;

const mapUrl = isDev
    ? EnvHelper.trimEnv(import.meta.env.VITE_MAP_URL) ||
      EnvHelper.trimEnv(import.meta.env.VITE_APP_URL)
    : "";

const appUrl = isDev
    ? EnvHelper.trimEnv(import.meta.env.VITE_APP_URL) ||
      EnvHelper.trimEnv(import.meta.env.VITE_MAP_URL)
    : "";

const endpoint =
    EnvHelper.trimEnv(import.meta.env.VITE_MAP_ENDPOINT) || "/api";

const mapExtent = EnvHelper.parseMapExtent(
    EnvHelper.trimEnv(import.meta.env.VITE_DEFAULT_MAP_EXTENT) ||
    EnvHelper.trimEnv(import.meta.env.VITE_MAP_EXTENT)
);

// 1. Initialize global DAMap options outside React rendering.
initDamap({
    mapPort,
    appPort,
    mapUrl,
    appUrl,
    endpoint,
    mapExtent,
    appName,
    authentication: { mode: authenticationMode },
    appLayout: {
        branding: {
            name: appName,
            subtitle: appSubtitle,
            ...(logoUrl ? { logoUrl } : {}),
            logoAlt: appName,
        },
        header: {
            defaultTitle: appName,
            height: 65,
            showHome: true,
            homePath: "/",
            showNavigation: true,
            showThemeToggle: true,
            showLogin: true,
        },
        footer: {
            mode: "sticky",
            height: 50,
            copyright:
                EnvHelper.trimEnv(import.meta.env.VITE_APP_COPYRIGHT) || appName,
            showYear: true,
            showPoweredBy: true,
            securityNotice: "Authorized access only",
        },
    },
});

// 2. Initialize MapApi only in server-connected mode.
if (!isLocalAuthMode()) {
    initMapApi(snackbarRef);
}

// 3. Create and register the host AppVM once.
export const appVM = new AppVM();
registerAppVM(appVM);

// 4. Register Administration only in server mode (optional).
export const adminPortalVM = !isLocalAuthMode()
    ? appVM.registerPortalVM(new AdminPortalVM())
    : undefined;

// 5. Register actual application portals here as they are implemented.
// No application-specific portal is registered in the initial boilerplate.
