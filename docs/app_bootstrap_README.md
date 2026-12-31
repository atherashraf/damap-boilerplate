# DAMap — Bootstrap a React host application

This guide explains how to create a React/TypeScript host using the DAMap library and how to customize the DAMap Application Boilerplate. The initial application can run locally without DAMapQL. Administration and workflow-driven portals are optional server-dependent extensions, not prerequisites for a new application.

If you are starting with the existing boilerplate repository, follow its [root README](../README.md) and [installation guide](../INSTALL.md). The boilerplate tracks DAMap as a Git submodule; initialize the recorded library commit after cloning. Do not recreate the Vite project, add a second integration or replace working configuration merely to follow this guide.

## Contents

- [1. Architecture and responsibilities](#1-architecture-and-responsibilities)
- [2. Create a host or use the boilerplate](#2-create-a-host-or-use-the-boilerplate)
- [3. Initialize and maintain the DAMap submodule](#3-initialize-and-maintain-the-damap-submodule)
- [4. Dependencies and development tooling](#4-dependencies-and-development-tooling)
- [5. Application folder structure](#5-application-folder-structure)
- [6. Environment and authentication modes](#6-environment-and-authentication-modes)
- [7. Theme and application view model](#7-theme-and-application-view-model)
- [8. Application bootstrap](#8-application-bootstrap)
- [9. React entry point and application shell](#9-react-entry-point-and-application-shell)
- [10. Authentication, routing and portal lifecycle](#10-authentication-routing-and-portal-lifecycle)
- [11. Developer homepage and application extensions](#11-developer-homepage-and-application-extensions)
- [12. Verification and troubleshooting](#12-verification-and-troubleshooting)

## 1. Architecture and responsibilities

DAMap supplies reusable application infrastructure, authentication, layout, portal lifecycle, GIS controls and workflow runtime components. The host application supplies application identity, configuration, domain pages, custom tools and business services.

```mermaid
flowchart TD
    Main["src/main.tsx"] --> Bootstrap["src/app/AppBootstrap.ts"]
    Bootstrap --> Config["initDamap: layout, authentication, API configuration, extent"]
    Config --> Mode{"Authentication mode"}
    Mode -->|Local development| Local["No server MapApi or Administration registration"]
    Mode -->|Server| Server["Initialize MapApi"]
    Local --> VM["Host AppVM extends BaseAppVM; register one instance"]
    Server --> VM
    VM --> Registry["Register application PortalVM instances; Administration in server mode if required"]
    Registry --> Shell["App: theme, router, snackbar"]
    Shell --> Routes["AppRoutes"]
    Routes --> Home["Public homepage /"]
    Routes --> Login["Application login /login"]
    Login --> Session["Initialize portal session using authenticated identity"]
    Session --> Landing["AppVM landing resolver"]
    Landing --> One["Single accessible portal"]
    Landing --> Select["/portals: selection, loading, or no-access"]
    Home --> Guides["Getting Started and extension guides"]
    One --> Page["PortalConfig declares pages; PortalVM manages access and behavior"]
    Select --> Page
```

For the empty local boilerplate, successful sign-in returns to the public homepage because there is no application portal to enter. When application portals are registered, the landing resolver determines the appropriate destination. Portal configuration and portal behavior remain separate from application startup.

### Server-backed reference architecture

![DAMap reference architecture: bootstrap, application VM, configuration-driven static and workflow portals, and dynamic routing](app_bootstrap_architecture.webp)

*This supplied diagram illustrates the server-backed EGIS example, including Administration and Green Parcel. It is not the default local boilerplate startup flow. The current boilerplate uses `src/app/AppBootstrap.ts`, `src/app/AppRoutes.tsx`, a public homepage and conditional backend-dependent registration. Green Parcel and its workflow are not shipped as required application portals.*

| Component | Responsibility |
| --- | --- |
| `initDamap` | Global DAMap options: layout, authentication mode, map extent, service URLs and endpoint. |
| `AppBootstrap.ts` | Host composition root: resolve environment, initialize DAMap, conditionally initialize services, construct and register AppVM and portals. |
| `BaseAppVM` | Common application state, session and portal lifecycle, spatial filters, registry and landing resolution. |
| `AppVM` | Host-specific extension of BaseAppVM. |
| `PortalConfig` / `WorkflowPortalConfig` | Declarative identity, route definitions, pages, navigation and access configuration; workflow binding when applicable. |
| `PortalVM` | Portal behavior, initialization, access decisions, page paths and landing resolution. |
| `AppRoutes.tsx` | Public routes, authentication lifecycle, protected routes and dynamic rendering from the registry. |
| `App.tsx` | Application-wide MUI theme, router and snackbar providers. |
| `main.tsx` | Load bootstrap once before mounting the React application. |

## 2. Create a host or use the boilerplate

**Existing boilerplate:** create a downstream application from the template or clone the boilerplate with `--recurse-submodules`. Initialize the submodule using section 3 or the [installation guide](../INSTALL.md), then run `npm install` from the application root. Use `npm ci` on checkouts only when the submodule and matching committed lockfile are present.

**New host from scratch:** if you need to reconstruct the foundation, use Node.js, npm, Git and a Vite React TypeScript starter. Ensure your Node version meets the installed tooling's requirements.

```powershell
npm create vite@latest my-damap-app -- --template react-ts
cd my-damap-app
git init
git add .
git commit -m "Create React TypeScript host"
```

Keep the Vite root element and `/src/main.tsx` script in `index.html`. Remove starter demo UI and styles when replacing the landing page. All following commands run from the host repository root.

## 3. Initialize and maintain the DAMap submodule

The host tracks DAMap at `src/libs/damap/` using a Git submodule, with the library repository's `main` as the configured update branch. Git stores a compatible commit reference rather than a second copy of the library.

For normal checkout or creation from the template:

```powershell
git submodule update --init --recursive
git submodule status
```

Confirm that `src/libs/damap/package.json` and the library sources are present before installing npm dependencies. Do not add DAMap again if the submodule is registered.

To deliberately update DAMap, start with clean host and submodule working directories:

```powershell
git submodule update --remote src/libs/damap
npm install
npm run build
git add src/libs/damap package.json package-lock.json
git commit -m "Update DAMap library"
```

The normal update command restores the pinned version; `--remote` is for deliberate upgrades. Keep application-specific code outside the library directory. Commit and publish any shared library improvements in DAMap first, before recording the resulting commit in the application.

For a host created from scratch **without** a DAMap integration, add the submodule once after the initial host commit:

```powershell
git submodule add -b main https://github.com/atherashraf/damap-lib.git src/libs/damap
git add .gitmodules src/libs/damap
git commit -m "Integrate DAMap as Git submodule"
```

Do not ignore the submodule Git reference in the application. See [INSTALL.md](../INSTALL.md) for alternative approaches.

## 4. Dependencies and development tooling

### 4.1 Local DAMap package

The supplied host manifest uses a local file dependency, rather than the old npm workspace declaration. Merge this entry into your host's existing `dependencies`; do not replace the other dependencies or give the host the package name `damap`.

```json
{
  "private": true,
  "dependencies": {
    "damap": "file:src/libs/damap"
  }
}
```

Run `npm install` after initializing the DAMap submodule or changing dependencies. Use `npm ci` for a checkout that already includes the submodule and a matching committed lockfile. The Git submodule supplies source at its recorded commit; the local npm dependency links that source and lets npm resolve its dependencies and peer requirements.

The `file:` entry alone does not declare every peer in the host manifest. Modern npm can resolve compatible required peers, but optional peers and application-specific imports may still need explicitly declared packages. Declare direct host dependencies (React, MUI, React Router and any other packages actually imported by the host) with versions compatible with the DAMap peer ranges. Keep React and React DOM aligned and avoid duplicate React runtimes.

```powershell
npm install
npm ls damap react react-dom @mui/material react-router-dom
npm ls --all
```

Do not copy a historical list of fixed package versions into an already working application. Use the current DAMap manifest and host lockfile. For unresolved peer conflicts, inspect the range reported by npm and align the relevant versions rather than masking conflicts with `--legacy-peer-deps`. If MUI's date adapter imports `date-fns/addDays`, install the compatible `date-fns` version required by that adapter.

A registry-distributed DAMap package is an alternative only if the publisher, package version, public exports, stylesheet and host import integration are verified. The current source-based host cannot switch by changing the dependency declaration alone. See [INSTALL.md](../INSTALL.md#published-npm-package) for the conditional package-consumer process.

### 4.2 Consistent aliases

TypeScript, Vite and test tooling must resolve the same source directories:

| Alias | Target |
| --- | --- |
| `@/` | `src/` |
| `@damap/` | `src/libs/damap/` |

Merge these settings into the existing `tsconfig.app.json`. The example shows only the relevant fields; retain the generated compiler options, strictness, JSX settings and project references.

```jsonc
{
  "compilerOptions": {
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "noEmit": true,
    "types": ["vite/client"],
    "paths": {
      "@/*": ["./src/*"],
      "@damap/*": ["./src/libs/damap/*"]
    }
  },
  "include": ["src"]
}
```

Keep one `paths` declaration. The public DAMap imports and internal alias imports must refer to the same library source, rather than distinct installed copies.

In the existing `vite.config.ts`, retain any configured plugins and options and add the corresponding aliases. An ESM-safe reference configuration:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
            "@damap": fileURLToPath(
                new URL("./src/libs/damap", import.meta.url)
            ),
        },
    },
});
```

Keep the Node tooling configuration (`tsconfig.node.json`) aligned with the configuration files that exist, including `vite.config.ts` and `vitest.config.ts` if used. Keep the current ESLint flat configuration and React Hooks rules. If the host lints only application code, exclude `src/libs/damap/**` explicitly; otherwise maintain the library's ESLint compatibility as well. This does not remove the imported DAMap source from the TypeScript build.

### 4.3 Optional Vitest setup

If Vitest is not already part of the host, install it as a development dependency along with Node types if needed. Add `"test": "vitest run"` to the existing scripts. Reuse the Vite configuration so the aliases agree:

```ts
// vitest.config.ts
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
    viteConfig,
    defineConfig({ test: { environment: "node" } })
);
```

Use a browser-like test environment (such as jsdom, installed separately) when testing browser components. Include this config in the tooling project. Run the test script only after it has been configured.

## 5. Application folder structure

```text
damap-boilerplate/
├── public/                            # Host branding and public assets
├── .gitmodules                        # DAMap submodule URL, path and branch
├── Dockerfile                          # Build frontend and serve with Nginx
├── docker-compose.yml                  # Frontend container and backend reachability
├── nginx.conf                          # SPA and upstream routes
├── docs/
│   ├── app_bootstrap_README.md
│   └── app_bootstrap_architecture.webp
├── src/
│   ├── app/
│   │   ├── AppBootstrap.ts             # Composition root
│   │   └── AppRoutes.tsx               # Session lifecycle and route rendering
│   ├── vm/
│   │   └── AppVM.ts                    # Host application view model
│   ├── theme/
│   │   └── AppTheme.ts                 # MUI light and dark theme
│   ├── portals/
│   │   ├── HomePage.tsx                # Public application homepage
│   │   ├── auth/
│   │   │   └── AuthPage.tsx
│   │   └── myPortal/                   # Example extension; create when needed
│   │       ├── MyPortalConfig.tsx
│   │       ├── MyPortalVM.ts
│   │       ├── pages/
│   │       ├── components/             # Optional portal UI
│   │       ├── services/               # Optional domain services
│   │       └── tools/                  # Optional application-specific map tools
│   ├── boilerplate/
│   │   ├── BoilerplateContainer.tsx
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── BoilerplateHero.tsx
│   │   │   ├── GettingStarted.tsx
│   │   │   ├── ExtendingApplication.tsx
│   │   │   ├── GuideCard.tsx
│   │   │   ├── GuideCode.tsx
│   │   │   ├── GuideDialog.tsx
│   │   │   ├── GuideFlow.tsx
│   │   │   └── CustomToolsGuide.tsx
│   │   └── dialogs/
│   │       ├── PortalGuideDialog.tsx
│   │       ├── DAMapGuideDialog.tsx
│   │       ├── WorkflowGuideDialog.tsx
│   │       └── SyncExternalStoreGuideDialog.tsx
│   ├── libs/
│   │   └── damap/                      # Git submodule; pinned DAMap commit
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts                   # If used for environment declarations
├── tests/                              # Unit, component, integration and optional smoke tests
├── .env.development.local              # Personal local configuration
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts                    # Host unit test configuration
└── README.md
```

This is the recommended host layout. `myPortal/` is an example to be added when a real feature needs it. Maintain exactly one application VM implementation under `src/vm/AppVM.ts`; do not create an additional AppVM at the root of `src/`. Keep startup code in `src/app/` and the theme in `src/theme/`.

## 6. Environment and authentication modes

### 6.1 Local development (without DAMapQL)

Create `.env.development.local`:

```dotenv
VITE_AUTH_MODE=local
VITE_APP_NAME=DAMap Application
VITE_APP_SUBTITLE=Application Boilerplate
VITE_DEFAULT_MAP_EXTENT=6800000,2700000,8600000,4500000
```

The map extent is an example in EPSG:3857, in the order minX, minY, maxX, maxY. Customize it for the application. The local mode is explicitly enabled only during development. The current local authentication implementation uses a credential-free sign-in action, a development-only Local Administrator identity and a browser session marker. It does not obtain a server JWT or verify credentials against DAMapQL. Logout clears the local session.

Local mode is intended to build and test the application layout, static portals and client-side GIS tools. The bootstrap should not initialize the server MapApi singleton or register the server-dependent Administration portal in local mode. Other portals that depend on server APIs should also be registered only in server mode unless explicitly supplied with appropriate mocks.

### 6.2 Server-connected development

Switch to server mode when you need real authenticated APIs:

```dotenv
VITE_AUTH_MODE=server
VITE_APP_NAME=My Application
VITE_APP_SUBTITLE=My application subtitle
VITE_APP_PORT=8998
VITE_MAP_PORT=8998
VITE_MAP_ENDPOINT=/api
VITE_DEFAULT_MAP_EXTENT=6800000,2700000,8600000,4500000
# VITE_APP_URL=http://localhost:8998
# VITE_MAP_URL=http://localhost:8998
# VITE_APP_LOGO_URL=/assets/logo.png
# VITE_APP_COPYRIGHT=My Organization
```

Example ports and URLs must be replaced with those of your actual services. `mapUrl` is the map service base URL; `appUrl` is the application service base URL. The bootstrap below lets either service fall back to the other configured URL or port during development. Production uses relative, same-origin base URLs unless you intentionally configure another deployment architecture.

Restart Vite when environment values change. The `VITE_*` values are exposed to the browser; never store backend credentials, signing keys or tokens in them. Keep private local environment overrides out of Git. In production, configure SPA fallback and backend API forwarding at the deployment server.

> Local authentication is not a security boundary, runtime authorization mechanism or production offline-login implementation. A production thick client requiring offline login must have a separately designed, approved authentication model. Backend APIs must always enforce their own authentication and authorization.

## 7. Theme and application view model

### 7.1 Theme — `src/theme/AppTheme.ts`

Use MUI's theme system for light and dark modes. Keep the full theme currently shipped with the boilerplate; a minimal customization example is:

```ts
import { createTheme } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material";

export const createAppTheme = (mode: PaletteMode) =>
    createTheme({
        palette: {
            mode,
            primary: {
                main: mode === "dark" ? "#5DD6C7" : "#087F79",
            },
            secondary: {
                main: mode === "dark" ? "#B67C8D" : "#782B40",
            },
            background: {
                default: mode === "dark" ? "#0B1220" : "#F4F7FA",
                paper: mode === "dark" ? "#151F30" : "#FFFFFF",
            },
        },
        typography: {
            fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif",
            button: { fontWeight: 700, textTransform: "none" },
        },
        components: {
            MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
        },
    });
```

The colors are illustrative, not a requirement to replace the existing theme. Customize typography and component overrides here rather than inside shared DAMap source.

### 7.2 Host AppVM — `src/vm/AppVM.ts`

```ts
import BaseAppVM from "@damap/app/vm/BaseAppVM";

export type { SpatialFilter } from "@damap/app/vm/BaseAppVM";

export class AppVM extends BaseAppVM {
    // Host-specific application behavior.
}

export default AppVM;
```

BaseAppVM provides common portal and session behavior. Keep genuinely application-wide state in AppVM; put portal-specific workflow and domain logic in the portal VM or the relevant services.

## 8. Application bootstrap

`src/app/AppBootstrap.ts` is the composition root. It resolves environment settings, configures DAMap, creates and registers one AppVM, initializes backend-dependent infrastructure only when appropriate and registers portals.

The following is a reference version based on the local/server configuration and host API. Customize the branding, layout and extent and retain any additional valid host settings in your existing bootstrap.

```ts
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
```

The reference assumes the current DAMap configuration supports `authentication` and `isLocalAuthMode()`. The local mode is enforced by the library and the host's development-only guard. Registration creates controller instances; user-specific portal permissions and workflow definitions are loaded after authentication, not during import of the bootstrap. Do not call `initDamap`, `registerAppVM` or `new AppVM()` from component rendering.

### Adding a portal

Create the page components, configuration and subclass first (the files below are examples to create, not existing boilerplate modules):

```tsx
// src/portals/myPortal/MyPortalConfig.tsx
import type { PortalConfig } from "@damap/app/portals/PortalConfig";
import Dashboard from "./pages/Dashboard";

export const myPortalConfig: PortalConfig = {
    portalKey: "my_portal",
    portalPath: "/my-portal",
    title: "My Portal",
    description: "My application workspace",
    preferredLandingPageKey: "dashboard",
    routes: [
        {
            key: "dashboard",
            path: "/my-portal/dashboard",
            label: "Dashboard",
            element: <Dashboard />,
            allowedRoles: ["viewer"],
        },
    ],
};
```

```ts
// src/portals/myPortal/MyPortalVM.ts
import PortalVM from "@damap/app/portals/PortalVM";
import { myPortalConfig } from "./MyPortalConfig";

export default class MyPortalVM extends PortalVM {
    static readonly PORTAL_KEY = "my_portal";

    constructor() {
        super(myPortalConfig);
    }
}
```

Then add the import and registration to AppBootstrap:

```ts
import MyPortalVM from "@/portals/myPortal/MyPortalVM";

// After registerAppVM(appVM):
export const myPortalVM = appVM.registerPortalVM(new MyPortalVM());
```

Use a page-access role appropriate to your application. The local administrator identity in the current implementation is synthetic and privileged; it is not evidence that an ordinary server user will have access. Test actual role access in server mode. A workflow portal uses `WorkflowPortalConfig` and an active backend `workflowKey`; register it in server mode unless suitable test services are available.

Give each portal a unique key and a unique absolute root path other than `/`, without trailing slash, parameter, query, fragment or wildcard. Its page routes must be under its portal root and have unique page keys. Pages use regular React components and may contain their own services, panels and interactive tools. The application router builds routes from the registered portal list, so do not hard-code a duplicate route for every new page.

## 9. React entry point and application shell

### 9.1 `src/main.tsx`

Load the bootstrap before React mounts. Import DAMap CSS once using the library's supported stylesheet entry; do not reintroduce the Vite starter demo styles.

```tsx
import "./app/AppBootstrap";
import "damap/damap.css";

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
```

### 9.2 `src/App.tsx`

App owns the application-wide providers, not portal registration. The example uses the current folder paths and a generic theme storage key. If replacing a working shell, preserve any existing host-level providers and preferences.

```tsx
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
```

Use one router and one application VM instance. React StrictMode is compatible with TypeScript template literals and is unrelated to IDE language inspections.

## 10. Authentication, routing and portal lifecycle

The application login page lives under `src/portals/auth/AuthPage.tsx`. The host decides where the login form sends the user. DAMap's LoginForm uses the configured mode: in local mode it offers Sign In Locally; server mode uses the backend authentication flow. If the application exposes reset and activation forms, keep them on their own public server-mode routes.

### 10.1 Landing policy

For the empty local boilerplate, pass `"/"` as the login form's default post-login path instead of opening the empty portal selector. Once static or server-backed portals exist, the application can use `"/portals"` or a validated, authorized return path. Portal permissions are evaluated by the authenticated route and portal controller, not by the login UI.

A minimal login-only AuthPage illustrates the default behavior:

```tsx
import { Box } from "@mui/material";
import { Navigate } from "react-router-dom";
import LoginForm from "@damap/app/auth/LoginForm";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";
import { isLocalAuthMode } from "@damap/config";
import { AuthServices, useAppVM } from "@/libs/damap";

export default function AuthPage() {
    useLayoutVM({ title: "Sign In", footerMode: "sticky" });
    const appVM = useAppVM();
    const postLoginPath =
        isLocalAuthMode() && appVM.getPortalVMs().length === 0
            ? "/" : "/portals";

    if (AuthServices.hasUsableSessionSync()) {
        return <Navigate to={postLoginPath} replace />;
    }

    return (
        <Box sx={{ flex: 1, display: "grid", placeItems: "center", p: 2 }}>
            <LoginForm defaultPostLoginPath={postLoginPath} />
        </Box>
    );
}
```

If the existing AuthPage supports requested-route restoration or reset/activation forms, retain those capabilities. Validate return paths as internal application paths and apply the existing access guards. The archive includes a richer AuthPage which also restores validated internal return paths and renders server-only reset and activation forms. The minimal example illustrates login behavior only.

### 10.2 Session synchronization and dynamic routes

In `src/app/AppRoutes.tsx`, subscribe to the existing AppVM registry, initialize portal permissions after login or session restoration, and reset them after logout or account changes as appropriate. The source below reflects the starter routing pattern. The session initialization API owns loading and permissions. The included AuthPage supports public reset and activation routes in server mode.

```tsx
import {
    AppLayout,
    AuthenticatedRoutes,
    NoFoundPage,
    PortalRoute,
    PortalsPage,
    RouteFallback,
    UnauthorizedPage,
    useAppVM,
    useAuth,
} from "@/libs/damap";
import { Route, Routes, useNavigate } from "react-router-dom";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import AuthPage from "@/portals/auth/AuthPage";
import HomePage from "@/portals/HomePage";
import { isLocalAuthMode } from "@damap/config";

interface AppRoutesProps {
    toggleMode: () => void;
}

export default function AppRoutes({ toggleMode }: AppRoutesProps) {
    const appVM = useAppVM();
    const navigate = useNavigate();
    const { userKey, isLoggedIn, roles, isSuperuser, isAdmin } = useAuth();
    const rolesKey = JSON.stringify(roles);

    useEffect(() => {
        if (!isLoggedIn || userKey === null) {
            if (appVM.hasPortalSession) appVM.resetPortalVMs();
            return;
        }

        void appVM.initializePortalVMs({
            userKey,
            roles: JSON.parse(rolesKey) as string[],
            isSuperuser,
            isAdmin,
        }).catch((error: unknown) => {
            console.error("[AppVM] Portal initialization failed:", error);
        });
    }, [appVM, userKey, isLoggedIn, rolesKey, isSuperuser, isAdmin]);

    useSyncExternalStore(
        appVM.subscribePortals,
        appVM.getPortalSnapshot,
        appVM.getPortalSnapshot
    );

    const portals = appVM.getPortalVMs();

    const handleLogout = () => {
        // AppLayout's auth flow signs out; discard the prior portal session.
        if (appVM.hasPortalSession) appVM.resetPortalVMs();
        navigate("/login", { replace: true });
    };

    return (
        <Routes>
            <Route element={
                <AppLayout
                    toggleMode={toggleMode}
                    onLogin={() => navigate("/login")}
                    onLogout={handleLogout}
                />
            }>
                {/* Public application home and login, not portal routes. */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                {!isLocalAuthMode() && (
                    <>
                        <Route path="/reset-password" element={<AuthPage mode="reset" />} />
                        <Route path="/activateaccount" element={<AuthPage mode="activate" />} />
                    </>
                )}

                <Route element={<AuthenticatedRoutes />}>
                    <Route path="/portals" element={
                        <Suspense fallback={<RouteFallback />}>
                            <PortalsPage />
                        </Suspense>
                    } />

                    {portals.flatMap(portal => [
                        <Route
                            key={`${portal.portalKey}-root`}
                            path={portal.portalPath}
                            element={<PortalRoute portal={portal} />}
                        />,
                        ...portal.getRoutes().map(page => (
                            <Route
                                key={`${portal.portalKey}-${page.key}`}
                                path={page.path}
                                element={<PortalRoute portal={portal} pageKey={page.key} />}
                            />
                        )),
                    ])}

                    <Route path="/unauthorized" element={<UnauthorizedPage />} />
                </Route>
                <Route path="*" element={<NoFoundPage />} />
            </Route>
        </Routes>
    );
}
```

Do not move the public homepage inside AuthenticatedRoutes or treat it as a portal. The header Home action should target `/`. Use the existing session/route lifecycle rather than separate login effects in each page. If the actual host already has more complete authentication or route handling, use the reference as a contract for the current structure, not a reason to replace working features.

| Situation | Destination or behavior |
| --- | --- |
| Initial visit, signed out | Public HomePage with the Sign in action and developer guides. |
| Local sign-in, no registered portals | Return to HomePage, with signed-in status and guidance to create a portal. |
| Portal initialization in progress | Loading state; avoid entering pages before access is resolved. |
| One accessible portal | Resolve to that portal root and its authorized landing page. |
| Multiple accessible portals | `/portals` allows selecting the available workspace. |
| Zero accessible portals when using registered portals | Normal no-access state; do not grant additional permissions just to show a page. |
| Requested protected URL | Require authentication, initialize the session, restore an authorized path when supported. |
| Logout or user/role change | Clear or reinitialize portal state so the previous user's permissions do not remain active. |

If the home page has its Continue button, use the registered AppVM's `resolveLandingPath()` after portal initialization. Do not assume Administration is always available.

## 11. Developer homepage and application extensions

The starter HomePage renders the removable boilerplate module:

```tsx
// src/portals/HomePage.tsx
import BoilerplateContainer from "@/boilerplate/BoilerplateContainer";

export default function HomePage() {
    return <BoilerplateContainer />;
}
```

The initial screen is a developer guide, not a business portal. It provides six getting-started actions and the following extension guides:

| Guide | Scope |
| --- | --- |
| Portal creation | PortalConfig vs PortalVM, valid paths, pages, roles, registration and navigation. |
| DAMap implementation | MapView embedding, map readiness, MapVM, client overlays and backend DA layers. |
| Custom Tools (inside DAMap implementation) | CustomToolManager; exclusive activation, event registration, cursor, Escape and cleanup; simple tool and Identifier-style panel examples. |
| Workflow implementation | WorkflowPortalConfig, backend page access, entity instances and runtime status/action/timeline controls. |
| Reactive state management | `useSyncExternalStore` with stable snapshots for AppVM and PortalVM; MapVM event subscriptions; React state for temporary UI. |

MapView provides its own MapVM context. New maps, local geometry and client-side overlays can be developed without a DAMapQL backend, although remote basemaps may still use the network. Saved maps, backend-managed layers, workflow definitions and server operations need configured services.

Keep custom tool controls, tool panels and business logic inside the application portal. CustomToolManager manages its own event listeners, cursor, messages and Escape cancellation. For advanced editing, application code must also remove owned Draw/Modify/Snap interactions, previews, selections and stale async work on completion, cancellation, unmount and tool replacement; exclusive manager activation alone does not provide that cleanup.

Workflow runtime controls require an active configured backend workflow. Host domain executors must coordinate business validation and workflow transitions using authorized backend operations. UI roles or a synthetic local identity do not replace server-side authorization.

When the real application is ready, replace `src/portals/HomePage.tsx` with your own landing page and remove `src/boilerplate/` once nothing imports it. Keep application bootstrap, the AppVM, themes, authentication and dynamic routing.

## 12. Verification and troubleshooting

### 12.1 Build checks

After installing DAMap in the downstream application, use the following checks. On a fresh installation run `npm install` instead of `npm ci` if the lockfile does not yet match:

```powershell
npm ci
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run build
npm run dev
```

Vitest is configured in the starter, and `npm test` runs the basic source-contract tests under `tests/unit/`. A further inheritance test can be useful once all DAMap modules and test environment dependencies are available:

```ts
import { expect, test } from "vitest";
import AppVM from "@/vm/AppVM";
import BaseAppVM from "@damap/app/vm/BaseAppVM";

test("host AppVM extends BaseAppVM", () => {
    expect(AppVM.prototype).toBeInstanceOf(BaseAppVM);
});
```

Place the test in the host's configured test directory, for example `tests/unit/Bootstrap.test.ts`. Do not import the bootstrap module merely to test inheritance; it initializes global runtime state.

### 12.2 Acceptance checklist

| Check | Expected behavior |
| --- | --- |
| Start with `VITE_AUTH_MODE=local` and no DAMapQL | Public homepage renders; no credential or server request is required for local sign-in. |
| Local sign-in with no portals | Development identity is displayed; the homepage continues to provide guidance. |
| Local sign-in/logout and refresh | The local session restores or is cleared as intended; no server token is generated. |
| Local Administration and MapApi | Server-dependent initialization/registration remains disabled. |
| Theme toggle and reload | Both themes render; the selected preference persists. |
| Open every developer guide | Tabs, images, example copy, Close controls and narrow screens work. |
| Add a static portal | Correctly registered and authorized pages can be reached; blocked pages remain blocked. |
| Server login | Real backend session and portal permissions resolve. |
| Single/multiple/no accessible portal | Proper landing or selector/no-access behavior. |
| Direct protected URL and refresh | Access checks are enforced; deployed SPA returns the app shell. |
| Logout, change account or roles | Prior portal access does not leak to the new session. |
| Production build | Server authentication is used; local sign-in is not enabled. |

The local and server cases are separate; the latter require reachable services and appropriate test users. Verify the host's current build and behavior before tagging a boilerplate release.

### 12.3 Troubleshooting

| Symptom | What to check |
| --- | --- |
| `Couldn't resolve date-fns/addDays` | Check the selected MUI date adapter and its compatible date-fns peer dependency. Install it when required. |
| Missing DAMap import or stylesheet | Verify the initialized submodule, local dependency, CSS export and Vite/TypeScript aliases. |
| Missing peer or incompatible React version | Compare the library's peer ranges against host direct dependencies and lockfile. |
| Vite reports another dev process for the project | Reuse the running server or stop it normally before starting a replacement. |
| No AppVM available on first render | Check the first import in main.tsx and the single registerAppVM call. |
| Local sign-in opens Administration or no-access | Guard the server-only registration; route an empty local boilerplate back to `/`. |
| Local tools trigger server requests | Ensure no server-dependent tool, layer, portal or workflow is activated without its services. |
| WebStorm flags `interface`, duplicate imports or missing pages inside guide examples | Check template-literal boundaries and .tsx file type. Run `npx tsc --noEmit -p tsconfig.app.json`; if it passes, inspect IDE language injection rather than removing React StrictMode. |
| Portal selector keeps loading | Check session identity, portal initialization, configured backend and API responses. |
| Production refresh returns 404 | Configure SPA fallback for application routes and API forwarding separately. See [DEPLOYMENT.md](../DEPLOYMENT.md). |

The complete boilerplate should provide a small, working application foundation. Leave application-specific portals, workflows, spatial editing tools, domain services and branding to its downstream applications.

## Container deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md) for the multi-stage Docker build, Nginx same-origin routing to the existing DAMapQL service on host port 8998, and runtime verification.
