# DAMap Application Boilerplate

A reusable React and TypeScript application foundation for building GIS-enabled, workflow-oriented and standalone applications using DAMap. The boilerplate provides application infrastructure and developer guides rather than a specific business application.

## Quick start

**Requirements:** Node.js and npm compatible with the host and DAMap dependencies, and Git with the `git subtree` command. The boilerplate intentionally does **not** contain DAMap library source, node_modules or a finalized lockfile. Install DAMap in each downstream application before installing the remaining npm dependencies.

Create a repository from the boilerplate template or clone the boilerplate and point its origin at your new application repository. Start in that application repository with an initial Git commit and a clean working tree.

### Recommended: Git subtree

```powershell
git subtree add --prefix=src/libs/damap https://github.com/atherashraf/damap-lib.git main_v1 --squash
npm install
Copy-Item .env.example .env.development.local
npm run dev
```

Copy the environment example only if you have not already created a local environment file. Open the URL printed by Vite. Do not run subtree add again if DAMap is already integrated in your checkout.

For normal subsequent installations of an existing application, use `npm ci` when the DAMap subtree and matching committed lockfile are already present.

### Alternative: npm-distributed DAMap

An npm package is an alternative deployment model when an authorized, compatible DAMap release is available from your configured registry. The current boilerplate uses source-level DAMap imports and aliases, so installing a registry package alone is not a drop-in replacement. See [INSTALL.md](INSTALL.md#option-b--npm-package-optional) for the prerequisites and migration steps.

The selected DAMap branch must include the local/server authentication configuration and LoginForm changes used by this host. If those library changes are still only in your GeoCAD working tree, synchronize them to the compatible DAMap branch first. For full setup instructions, including Git repository initialization, peer dependencies and updating DAMap, see [INSTALL.md](INSTALL.md).

### First run

The supplied `.env.example` documents all environment options used by AppBootstrap. The local environment defaults to `VITE_AUTH_MODE=local`. The public homepage (`/`) contains the Getting Started and Extending your application guides. Select **Sign in**, then **Sign In Locally**. Local mode creates a development-only administrator identity without a server or credentials. Until you register your own portal, the homepage remains the appropriate place to continue developing.

> **Important:** Local sign-in is not production authentication. The boilerplate uses server authentication for production builds. Do not use the local identity to authorize backend operations.

## What the boilerplate provides

- Application bootstrap, shared AppVM and portal registry.
- MUI light/dark themes, application layout, branding and notifications.
- Local development sign-in and server authentication.
- Dynamic routing for static and workflow-based portals.
- A developer homepage containing portal creation, DAMap integration (including custom tools), workflow implementation and reactive state management guides.
- Integration points for DAMap, installed separately as a Git subtree by default.

No application-specific portal, business workflow or domain service is required for the initial local development experience. The built-in Administration portal is available when the compatible server is configured and the portal is registered in server mode.

## Project structure

```text
src/
├── app/
│   ├── AppBootstrap.ts         # Configuration and VM registration
│   └── AppRoutes.tsx           # Authentication lifecycle and routes
├── vm/
│   └── AppVM.ts                # Extends DAMap BaseAppVM
├── theme/
│   └── AppTheme.ts             # Application light/dark theme
├── portals/
│   ├── HomePage.tsx            # Public application homepage
│   └── auth/
│       └── AuthPage.tsx        # Application authentication page
├── boilerplate/
│   ├── BoilerplateContainer.tsx
│   ├── components/             # Getting Started, guide cards and custom tools guide
│   ├── dialogs/                # Portal, DAMap, workflow and reactive-state guides
│   └── assets/                 # Developer-guide images
├── libs/
│   └── damap/                  # Added by downstream application, not shipped
├── App.tsx                     # Theme, router and snackbar providers
└── main.tsx                    # Bootstrap import and React entry
```

Maintain the host application view model only in `src/vm/AppVM.ts`. The host owns the application code under `src/` outside `libs/damap`. Each new application portal belongs in its own folder under `src/portals/`.

## Make it your application

| Step | Where | What to do |
| --- | --- | --- |
| 1. Configure | `src/app/AppBootstrap.ts` and environment files | Application name, subtitle, branding, map extent, API configuration and authentication mode. |
| 2. Theme | `src/theme/AppTheme.ts` | Customize light and dark palettes, typography and components. |
| 3. Create a portal | `src/portals/<feature>/` | Create React pages, a PortalConfig and a PortalVM subclass. |
| 4. Register it | `src/app/AppBootstrap.ts` | Register one instance with `appVM.registerPortalVM(...)`. |
| 5. Replace the homepage | `src/portals/HomePage.tsx` | Replace the temporary developer guide with the application's landing page. |
| 6. Connect services | Environment files and portal services | Configure DAMapQL or the application backend when functionality requires it. |

Also update the host package name, HTML title, favicon, branding assets and theme preference storage key. Once HomePage no longer references the guide module, remove `src/boilerplate/` if the guides are no longer needed. Keep the application bootstrap, routing, VM and theme infrastructure.

## Authentication and landing behavior

| Mode | Configuration | Behavior |
| --- | --- | --- |
| Local development | `VITE_AUTH_MODE=local` in a Vite development run | Credential-free local administrator; no server token. Skip server MapApi initialization and Administration registration. Develop local UI and standalone tools. |
| Server | `VITE_AUTH_MODE=server` (or the server default) | Authenticate with the configured backend; register Administration when required and initialize authorized portals. |

The home route `/` remains public and is **not** a registered portal. Login and any supported account-management routes are application-level routes. The protected `/portals` route is the portal selector, not the homepage. Once a portal is registered, the AppVM landing resolver handles entry to one accessible portal or selection among multiple accessible portals. Zero accessible portals use the normal no-access state; the empty local boilerplate returns to the homepage instead of deliberately opening that state.

## Extend the application

Use the guides on the homepage for:

- **Portal creation:** static portal configuration, page access, unique paths, routes and navigation.
- **DAMap implementation:** embed MapView, access its MapVM, load layers, and implement application-specific tools through CustomToolManager.
- **Workflow implementation:** configure a workflow portal and use runtime status, action and audit components with a compatible DAMapQL workflow engine.
- **Reactive state management:** subscribe to AppVM and PortalVM snapshots using `useSyncExternalStore`; use map events for MapVM and ordinary React state for temporary UI state.

Standalone map tools and local overlays can be developed without DAMapQL. Remote basemaps, saved maps, backend-managed layers, workflow execution and other backend operations require the corresponding available services. The guide examples are documentation, not activated portals or tools.

## Update DAMap

For an application that has already installed the DAMap subtree:

```powershell
git status --short
git subtree pull --prefix=src/libs/damap https://github.com/atherashraf/damap-lib.git main_v1 --squash
npm install
npm run build
```

Commit or stash pending changes first. Review conflicts and dependency changes and commit the application's updated lockfile. Preserve the downstream application's subtree integration history. The boilerplate repository itself should remain free of the DAMap subtree; test a new installation in a separate checkout.

For a registry-based installation, update the verified package version and follow the npm-package instructions in [INSTALL.md](INSTALL.md).

## Verify the application

```powershell
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run build
npm run dev
```

The included Vitest tests verify the host bootstrap import order and local dependency declaration; add domain and integration tests as needed. Check local login/logout, both themes, guide dialogs, homepage and portal routing. A new application's server-mode checks must also cover access permissions, direct route refreshes, account changes and backend authorization.

## Further documentation

See [INSTALL.md](INSTALL.md) for installation and dependency management, and the [DAMap application bootstrap guide](docs/app_bootstrap_README.md) for detailed installation, startup architecture, environment configuration, authentication modes, portal registration, routing and troubleshooting.
