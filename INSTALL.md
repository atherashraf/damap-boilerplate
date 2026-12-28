# Install and maintain DAMap

The standard boilerplate now includes DAMap as a **Git submodule at `src/libs/damap`**, tracking `main`. Git stores the exact library commit used by the application and a `.gitmodules` entry.

## Recommended installation: Git submodule

### Clone a new application

```powershell
git clone --recurse-submodules https://github.com/atherashraf/damap-boilerplate.git my-app
cd my-app
```

If using your existing repository or one created with the GitHub template, clone that repository with `--recurse-submodules`. If necessary, initialize from an existing checkout:

```powershell
git submodule update --init --recursive
git submodule status
Test-Path src/libs/damap/package.json
```

The final check should return `True`. If the submodule is private, the developer or build system must have permission to fetch the library.

If you are repurposing the boilerplate clone into a new independent repository, set your own origin before pushing:

```powershell
git remote rename origin boilerplate
git remote add origin YOUR_APPLICATION_REPOSITORY_URL
```

### Install npm dependencies

The host uses the local library package:

```json
{
  "dependencies": {
    "damap": "file:src/libs/damap"
  }
}
```

Install from the application root. Keep all other application dependencies.

```powershell
npm install
npm ls damap react react-dom @mui/material react-router-dom
```

A fresh downstream checkout with an initialized submodule and matching committed lockfile can instead use `npm ci`. Commit the manifest and lockfile together after dependency changes. Do not run npm install before the library is checked out.

Modern npm resolves required peers when possible; optional peers and direct application imports may need explicit dependencies. Inspect the current DAMap manifest and host lockfile before changing MUI/React/Router versions. If an adapter requires `date-fns`, retain the compatible dependency. Do not routinely use `--legacy-peer-deps`, which can conceal conflicts.

The uploaded host manifest already declares the local DAMap path, React and date-fns, and includes Vitest. It is retained unchanged to avoid invalidating the existing lockfile. Consider explicitly declaring the MUI, Emotion and Router packages at your currently installed compatible versions if your host imports them directly. If React Testing Library is used only for tests, it may be moved into devDependencies in a separate dependency change. Regenerate and commit the lockfile when changing the manifest.

### Environment and development

```powershell
Copy-Item .env.example .env.development.local
npm run dev
```

Skip the copy if the local file already exists. In a development run, `VITE_AUTH_MODE=local` enables the synthetic local identity without a backend login. Set `VITE_AUTH_MODE=server` and use service URLs/ports for backend-connected development; for example, `VITE_APP_PORT=8998`, `VITE_MAP_PORT=8998` and `VITE_MAP_ENDPOINT=/api` if compatible with your development backend routing. If the backend only handles unprefixed endpoints, use the backend-compatible endpoint or a development proxy. Production Docker configuration is separate.

Do not expose secrets through `VITE_*` variables. Keep local environment files outside Git. Local authentication is not allowed in production; it does not issue backend credentials.

### Verify

```powershell
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run build
```

Lint focuses on the host application. DAMap is maintained and linted in its own repository; the host still compiles the DAMap modules it imports. Verify local login and all relevant server-mode behavior.

## Maintain the submodule

The supplied configuration is:

```ini
[submodule "src/libs/damap"]
    path = src/libs/damap
    url = https://github.com/atherashraf/damap-lib.git
    branch = main
```

Commit both `.gitmodules` and the submodule reference; do not ignore `src/libs/damap`. Inspect `git ls-files --stage src/libs/damap`: mode `160000` identifies the submodule gitlink.

For a routine checkout, `git submodule update --init --recursive` restores the pinned commit. To deliberately upgrade:

```powershell
git status --short
git -C src/libs/damap status --short
git submodule update --remote src/libs/damap
npm install
npm run build
git add src/libs/damap package.json package-lock.json
git commit -m "Update DAMap library"
```

Start clean in both repositories. Review the new library commit, validate the application, then push the host commit. If you change the DAMap source inside the submodule, commit and publish that work in the DAMap repository first, then commit the resulting reference in the host. Otherwise downstream checkouts may not be able to fetch the pinned commit.

### Initialize only when absent

If building a separate host from scratch which does not already contain a DAMap submodule, commit the host foundation first, then:

```powershell
git submodule add -b main https://github.com/atherashraf/damap-lib.git src/libs/damap
npm install
git add .gitmodules src/libs/damap package.json package-lock.json
git commit -m "Integrate DAMap as Git submodule"
```

This is unnecessary for a clone of the current boilerplate. A transient download failure can be retried after checking for partial files; optionally use `--depth 1` to reduce a first clone. Do not delete an existing submodule containing changes.

## Alternative methods

### Git subtree

For a **separate host without an existing DAMap submodule**, a subtree incorporates the source directly into the application repository:

```powershell
git subtree add --prefix=src/libs/damap https://github.com/atherashraf/damap-lib.git main --squash
npm install
```

For a host that already uses a subtree, update it from its actual tracked branch, using `git subtree pull --prefix=src/libs/damap <repository-url> <branch> --squash`. Do not mix subtree and submodule at the same path. Migrating an existing integration requires an explicit clean migration and validation.

### Published npm package

An authorized registry-distributed DAMap release can be an alternative for package consumers. It is not a verified drop-in replacement for this source-based host. First verify the publisher, package name, version, peer ranges, public exports, declarations and CSS export. Then prepare a package-compatible host (without the submodule at that path) and install the verified release, for example `npm install damap@VERIFIED_VERSION` where the placeholder is the actual compatible version.

Replace local `@/libs/damap` imports and any `@damap/...` source imports with supported package exports, and align TypeScript/Vite/Vitest aliases. Do not install a different public package with the same name or create two DAMap runtime instances. Build and test this variant before using it.

## Deploy the frontend

Docker deployment requires an initialized submodule and a matching committed root lockfile. For the Nginx reverse proxy and separate DAMapQL host topology, see [DEPLOYMENT.md](DEPLOYMENT.md). The production build uses same-origin `/api`, not the development API port.

See [README.md](README.md) and the [detailed bootstrap guide](docs/app_bootstrap_README.md) for application extension.
