# DAMap Application Boilerplate

A reusable React, TypeScript and MUI application foundation for standalone and DAMapQL-backed GIS applications. It provides application bootstrap, local/server authentication, theme, portal routing, developer guides and optional Docker/Nginx deployment.

DAMap is integrated as a **Git submodule** tracking the library's `main` branch. The host repository stores a pinned library commit and the submodule configuration, not a duplicate of the library source.

## Quick start

**Requirements:** Git, Node.js and npm compatible with the project's locked dependencies. Node 24 is used by the Docker build. Docker and Docker Compose are needed only for container deployment.

### 1. Clone and initialize DAMap

```powershell
git clone --recurse-submodules https://github.com/atherashraf/damap-boilerplate.git my-app
cd my-app
```

For an existing checkout or an application created from the template with an uninitialized submodule:

```powershell
git submodule update --init --recursive
git submodule status
```

Git retrieves the version recorded by the application. Do not run subtree add in a checkout containing this submodule.

### 2. Configure your application repository

If cloning the boilerplate to develop a different application, point it to your own empty remote repository:

```powershell
git remote rename origin boilerplate
git remote add origin YOUR_APPLICATION_REPOSITORY_URL
```

Replace the placeholder URL. Skip this step when your application already has the correct origin (for example, it was generated from the template).

### 3. Install dependencies

```powershell
npm install
or 
npm ci
```
Use `npm install` when intentionally adding or updating dependencies.
Use `npm ci` instead on a fresh checkout with the matching committed `package-lock.json`. Keep the root manifest and lockfile in Git; Docker requires both. The package uses `"damap": "file:src/libs/damap"`, so initialize the submodule before installing.

### 4. Configure the development environment

```powershell
Copy-Item .env.example .env.development.local
```

Skip the copy if you already have a local override. The template documents application identity, branding, extent, authentication and service settings. Local development defaults to `VITE_AUTH_MODE=local`, allowing credential-free local sign-in without DAMapQL.

### 5. Start the application

```powershell
npm run dev
```

Open the URL printed by Vite. Follow the Getting Started and Extending your application guides on the public homepage.

### 6. Verify the application

```powershell
npx tsc -b
npm run lint
npm test
npm run build
```

The included tests check application bootstrap contracts; add domain and integration tests as necessary. Check local login/logout, both themes, guide dialogs and portal routing. For server mode, also verify actual backend authorization and page permissions.

### 7. Run integration and smoke tests (Optional)

The boilerplate provides standardized testing infrastructure
using Vitest and Playwright.

For backend integration testing, configure the test environment
and start DAMapQL:

```powershell
npm run test:integration
```

For browser smoke testing, install Chromium once:

```powershell
npx playwright install chromium
```

Start the application:

```powershell
npm run dev
```

In a separate terminal, run:

```powershell
npm run test:smoke
npm run test:smoke:headed
```

Application-specific smoke tests belong under `tests/smoke/`.
The directory is intentionally empty in a fresh boilerplate project.

See the [Application Testing Guide](tests/README.md) for
testing architecture, configuration and execution instructions.


## Make it your application

- Set identity and service configuration in `src/app/AppBootstrap.ts` and environment files.
- Customize light/dark themes in `src/theme/AppTheme.ts`.
- Extend `BaseAppVM` in `src/vm/AppVM.ts`.
- Create and register application-specific portals under `src/portals/`.
- Replace `src/portals/HomePage.tsx` when you no longer need the developer homepage; then optionally remove `src/boilerplate/`.

Local authentication is for development only. Production uses server authentication and all backend operations require server-side authorization.

## Update DAMap

Commit or stash pending work, then update the library to the tracked `main` branch:

```powershell
git submodule update --remote src/libs/damap
npm install
npm run build
git add src/libs/damap package.json package-lock.json
git commit -m "Update DAMap library"
```

Review and test the new library version before pushing the pinned commit. Normal checkouts should use `git submodule update --init --recursive`, not `--remote`.

## Docker deployment

The frontend Docker image serves the compiled React application through Nginx. DAMapQL is a separate service running on the Docker host at port **8998**. Nginx proxies browser requests for `/api/` and `/media/` to that backend, so production requests are same-origin.

After you have initialized the submodule, installed dependencies, and generated a matching lockfile:

```powershell
Copy-Item .env.docker.example .env.docker.local
docker compose --env-file .env.docker.local up -d --build
```

Skip copying the deployment environment if you already have one. By default, the frontend is published at `http://127.0.0.1:5176`. For deliberate network access or reverse-proxy deployments, configure the binding and TLS according to [DEPLOYMENT.md](DEPLOYMENT.md).

Docker is a production build: it requires server authentication and a reachable DAMapQL backend for server-dependent functions. It does not create or start the backend by itself.

## Further documentation


- [INSTALL.md](INSTALL.md): submodule, dependency management and alternative installation modes.
- [DEPLOYMENT.md](DEPLOYMENT.md): Docker, Nginx, DAMapQL routing and troubleshooting.
- [Application bootstrap guide](docs/app_bootstrap_README.md): application architecture, environment, authentication and portal integration.
- [Application Testing Guide](tests/README.md): Unit,
  component, integration and Playwright smoke testing.