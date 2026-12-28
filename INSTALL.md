# Install DAMap and start an application

The DAMap Application Boilerplate is a host application foundation, not a bundled copy of the DAMap framework. This repository deliberately does not include `src/libs/damap/`. Each downstream application installs the compatible library.

## Choose an installation method

| Method | DAMap source | Status for this boilerplate |
| --- | --- | --- |
| **A. Git subtree + npm install** | Versioned source under `src/libs/damap/`; local npm package | Recommended, matches the existing host imports and aliases |
| **B. npm package** | Authorized published package under `node_modules/` | Optional, requires a compatible release and a package-compatible host |

Do not install both variants of DAMap into the same application. They must not create separate AppVM registries, React contexts or duplicate library instances.

## Prepare the boilerplate repository (maintainer only)

If you are publishing the source-only boilerplate itself, extract the starter archive into the empty project root, review the files and create your initial commit without installing DAMap in that checkout:

```powershell
git init -b main
git add .
git status --short
git commit -m "Initial DAMap application boilerplate"
```

Create an empty GitHub repository named `damap-boilerplate` and, if it does not already have an origin, add its URL and push:

```powershell
git remote add origin https://github.com/atherashraf/damap-boilerplate.git
git push -u origin main
```

The maintainer's checkout stays free of DAMap source. To test the installation, create a separate downstream repository or clone of the published boilerplate. Do not publish the downstream test subtree back to the template.

## Before installation

Install a compatible Node.js version, npm and Git with `git subtree`. Check the host project's `package.json`, any Node version configuration and tooling requirements before choosing a version.

```powershell
node --version
npm --version
git --version
```

Create a new application repository using the GitHub boilerplate template, or clone it. If cloning rather than using the template, replace the placeholder URLs with your actual repositories. Create the new remote application repository empty before adding it here.

```powershell
git clone "YOUR_BOILERPLATE_REPOSITORY_URL" my-app
cd my-app
git remote rename origin boilerplate
git remote add origin "YOUR_NEW_APPLICATION_REPOSITORY_URL"
```

If you created the application with the GitHub template, clone that new application repository instead; its origin is already configured. You do not need to rename or add another origin.

Ensure your repository has at least one commit and no pending changes:

```powershell
git log -1 --oneline
git status --short
```

If this is a manually created project without Git history, initialize Git, add the host files and commit them first. Do not commit local environment files, credentials, IDE settings, build output or node_modules.

## Option A — Git subtree (recommended)

### 1. Install DAMap source

From the application root, with a clean working tree and no existing subtree at the destination:

```powershell
git subtree add --prefix=src/libs/damap https://github.com/atherashraf/damap-lib.git main_v1 --squash
```

This is a full repository URL; a separately configured `damap-lib` Git remote is unnecessary. The compatible library revision must contain the recent local/server authentication configuration, local LoginForm, portal registry and CustomToolManager APIs used by the host. Changes made locally in another application need to be synchronized to the shared DAMap source first. You may use a validated compatible DAMap tag or revision instead of the branch when you need a reproducible release baseline.

Verify the library is present:

```powershell
Test-Path src/libs/damap/package.json
```

Expected: `True`. After subtree installation, the library files and subtree integration history are part of the downstream application's Git repository, not the original boilerplate repository.

If the destination already exists and has a valid subtree integration history, do not add it again. See [Updating DAMap](#updating-damap).

### 2. Install npm dependencies

The supplied host manifest must retain its local library dependency:

```json
{
  "dependencies": {
    "damap": "file:src/libs/damap"
  }
}
```

Keep the other existing host dependencies. Run npm commands from the application root, not inside the subtree.

```powershell
npm install
npm ls damap react react-dom @mui/material react-router-dom
```

The subtree operation obtains the source; npm links the local package and resolves its dependency tree. The host manifest is based on the supplied GeoCAD dependency versions, explicitly declares the MUI/Emotion/Router imports and date-fns adapter dependency, and includes Vitest. The lockfile is deliberately generated in the downstream application after the library is present. Required peer dependencies may be resolved by npm, but optional peers and packages directly imported by the host may require explicit declarations. Use versions compatible with the current DAMap peer ranges. Do not conceal dependency conflicts with `--legacy-peer-deps`.

Commit the resulting application `package.json` and `package-lock.json` as appropriate. A source-only boilerplate may not have a finalized local-package lockfile until a downstream application first installs the library. On subsequent checkouts that already contain the subtree and a matching committed lockfile, use:

```powershell
npm ci
```

Do not run npm install or npm ci in a fresh source-only boilerplate with its local file dependency unresolved.

### 3. Set up environment and run

If no local environment file exists, copy the complete configuration template:

```powershell
Copy-Item .env.example .env.development.local
```

Customize application identity, map extent and optional branding. The provided development configuration sets `VITE_AUTH_MODE=local`, so you can use the application without DAMapQL. Start Vite:

```powershell
npm run dev
```

Open the printed URL, then select **Sign in → Sign In Locally**. The empty local boilerplate stays on the public getting-started homepage after sign-in; server-only Administration and MapApi are not initialized in local mode.

A client-only map may still need external basemaps or local input data. Backend-managed layers, workflows and real server authentication require their configured services.

### 4. Verify and commit

```powershell
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run build
```

The starter tests cover the import-order and dependency-path contracts, not a fully running DAMap instance. Verify the homepage, light and dark themes, sign-in/logout, developer guides and portal creation. Review `git status`; commit only the intended application and dependency changes. Preserve the subtree commit history and push to the new application's remote, not to the boilerplate template.

## Option B — npm package (optional)

This section describes the package-consumer alternative. **It is not a verified drop-in installation for the source-based boilerplate as shipped.** Use this approach only after validating an authorized DAMap package release and adapting the application to its published interfaces.

### 1. Verify the available package

The assumed unscoped package name is `damap`; use the actual authorized package name and registry if different. A package with the same name on a public registry is not sufficient evidence that it is the correct DAMap library.

For a configured registry and a candidate package:

```powershell
npm view damap name version repository peerDependencies exports
```

Verify the publisher/repository, compatible version, peer dependencies, JavaScript and type exports, stylesheet export and licensing/access requirements. If no compatible authorized package is published, use Option A.

### 2. Adapt and install the registry-based dependency

Start with a fresh downstream application that has not added the subtree. Prepare a package-compatible version of the host. Replace the existing `"damap": "file:src/libs/damap"` dependency with the verified release. For example, after substituting the actual authorized version for `VERIFIED_VERSION`:

```powershell
npm install damap@VERIFIED_VERSION
```

If the verified package uses a different scope or name, substitute that package and update the host imports accordingly. Install compatible host dependencies as required, including any optional peers your application actually uses.

### 3. Align the import contracts

The subtree-based host uses:

```tsx
import { useAppVM } from "@/libs/damap";
import PortalVM from "@damap/app/portals/PortalVM";
import "damap/damap.css";
```

For a registry package:
- Replace imports of the local source entry with the verified package's public entry, for example `import { useAppVM } from "damap"` if it is exported.
- Replace direct `@damap/...` imports with verified public package exports. Do not assume that every internal subpath is exported. If necessary, extend the DAMap public API and publish a compatible version before switching.
- Align TypeScript, Vite and Vitest aliases; the `@/` host alias remains useful, but aliases pointing to an absent `src/libs/damap/` must be removed or migrated.
- Verify the public stylesheet path and declarations.
- Ensure only one DAMap package instance is loaded so all MapVM/AppVM contexts and registries are shared.

Changing the dependency alone is insufficient. Migrate and build the application and its instructional examples as a coherent package-consumer variant.

### 4. Configure and verify

If absent, create the local environment file from `.env.example`, then run the same type checking, lint, build and local runtime checks as in Option A. Do not describe the package option as supported until this verification passes.

## Updating DAMap

### Existing subtree-based application

Commit or stash pending work and run:

```powershell
git status --short
git subtree pull --prefix=src/libs/damap https://github.com/atherashraf/damap-lib.git main_v1 --squash
npm install
npm run build
```

Pull from the release/branch that matches your baseline, review the changes and commit the lockfile. Do not run an initial subtree add again, and do not push application-specific code or subtree changes back to the library unintentionally. Shared library contributions should go through the DAMap repository's normal review process.

### npm-package application

Review the authorized release and migration requirements, then install the target verified package version and rebuild. Commit both the manifest and lockfile. Do not run subtree commands in the package-consumer variant.

## Environment and security

The `.env.example` file lists the supported application identity, branding, authentication, map extent and API variables. Commented entries are optional; activate them when they are needed by the deployment. Copy the file rather than editing the committed template with environment-specific secrets.

```text
.env.example              # Commit the generic configuration reference
.env.development.local    # Developer override; do not commit
```

Include `.env*.local` in `.gitignore`. Vite client variables (`VITE_*`) are exposed to the browser, so they must not contain credentials, JWTs, secrets or signing keys. Local mode is for development only; production builds must use server authentication and the backend must enforce authorization independently.

## Troubleshooting

| Symptom | Resolution |
| --- | --- |
| npm cannot locate `src/libs/damap` | The fresh boilerplate has not installed the subtree. Complete Option A step 1 first. |
| Git subtree destination already exists | Verify its integration history; if already installed, use pull. Do not overwrite the folder. |
| ESLint or TypeScript cannot resolve `@damap/...` | Confirm the subtree and aliases, or complete the registry-import migration. |
| Peer dependency conflict | Compare host dependencies to the current DAMap peer ranges. |
| Cannot resolve `date-fns/addDays` | Install the compatible date-fns version required by the selected MUI adapter. |
| WebStorm flags code inside guide example strings | Verify the .tsx/template literals and run the actual compiler; IDE inspections alone are not a build failure. |
| Local sign-in unexpectedly enters Administration | Check development mode and conditional registration in AppBootstrap. |
| Vite reports another process | Reuse the printed server URL or stop the existing process normally before restarting. |

See the [root README](README.md) for customizing the application, and the [detailed bootstrap guide](docs/app_bootstrap_README.md) for the architecture.
