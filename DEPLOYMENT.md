# Deploy the DAMap frontend with Docker and Nginx

This deployment starts the **frontend only**. DAMapQL must already be running on the Docker host, reachable from the Nginx container on TCP port **8998**.

## Deployment architecture

```mermaid
flowchart LR
    Browser["Browser<br/>127.0.0.1:5176"] --> Nginx["Frontend Docker container<br/>Nginx :80"]
    Nginx -->|"/ and application routes"| SPA["React static build"]
    Nginx -->|"/api/... — strip /api prefix"| Backend["DAMapQL<br/>host.docker.internal:8998"]
    Nginx -->|"/media/... — retain path"| Backend
```

| Browser request (default local binding) | Nginx behavior |
| --- | --- |
| `http://127.0.0.1:5176/` | Serve the built React application. |
| `http://127.0.0.1:5176/admin` | SPA fallback, then React routing and access checks. |
| `http://127.0.0.1:5176/api/ping` | Forward to `http://host.docker.internal:8998/ping`. |
| `http://127.0.0.1:5176/api/auth/...` | Forward to `http://host.docker.internal:8998/auth/...`. |
| `http://127.0.0.1:5176/media/example.geojson` | Forward to `http://host.docker.internal:8998/media/example.geojson`. |
| `http://127.0.0.1:5176/healthz` | Check Nginx availability; does not assert backend health. |

The example assumes DAMapQL exposes its actual routes without `/api` and uses FastAPI's external prefix (`root_path=/api`), as described in the supplied Nginx configuration. The browser communicates with Nginx at one origin; it does not make requests directly to the backend port.

Nginx replaces the matching location prefix when `proxy_pass` contains a URI. Therefore the trailing slash in `proxy_pass http://host.docker.internal:8998/;` inside `location /api/` is intentional. If the actual DAMapQL application instead mounts routes at `/api/...`, remove that trailing slash so Nginx preserves the prefix, and align the backend's external-prefix configuration. Do not strip the prefix twice.

## 1. Prerequisites

- Install Docker with Compose support.
- Initialize the application's DAMap submodule.
- Ensure the root `package.json` and matching `package-lock.json` are committed.
- Start DAMapQL on port 8998 and confirm a known backend endpoint, such as `/ping`.
- Ensure the Docker container can reach the backend's listening interface.

The default Docker build uses Node 24 Alpine for the Vite/TypeScript builder and Nginx Alpine for the static runtime. It copies the local DAMap source before `npm ci --include=dev` because the package is a local file dependency.

A build that fails to find `src/libs/damap/package.json` means the submodule wasn't initialized or was excluded from the Docker context. Do not ignore it in `.dockerignore`. A missing or mismatched lockfile should be fixed in the host application, not bypassed with npm install inside an otherwise reproducible Docker build.

## 2. Choose the deployment topology

### A. DAMapQL on the same host (supported by the supplied files)

The Compose service includes:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

The Nginx upstream uses `host.docker.internal:8998`. This accommodates Docker Desktop and host-gateway networking on Docker Engine installations that support it. When DAMapQL runs directly on the host, it must listen on an address reachable from the Docker container. A service bound only to host loopback may be unreachable from a Linux bridge network. Bind to a suitable interface and restrict access with the host firewall; do not unnecessarily expose port 8998 to the public internet.

If DAMapQL is a different container but publishes port 8998 on the host, this topology can still work provided that host port is reachable from the frontend container.

### B. DAMapQL in a shared Compose network (alternative)

If both services share a Docker network, use the backend's actual service name and container port in the two proxy_pass directives, for example:

```nginx
# Inside location /api/
proxy_pass http://damapql:8998/;

# Inside location /media/
proxy_pass http://damapql:8998;
```

Add the frontend to the existing shared network and use the real backend service name. No backend image or deployment definition is supplied here because DAMapQL is maintained separately. Do not use `localhost:8998` inside the Nginx container to reach a different container or the host.

## 3. Configure and build

For an existing application checkout:

```powershell
git submodule update --init --recursive
npm install
```

Use `npm ci` when the existing manifest and lockfile match. Commit any legitimate root lockfile changes.

The normal development configuration is `.env.example` → `.env.development.local`. Docker uses a separate file:

```powershell
Copy-Item .env.docker.example .env.docker.local
```

Skip the copy when you already have a customized deployment configuration. The deployment template contains the frontend host binding/port and public branding and map extent variables.

```dotenv
FE_BIND_IP=127.0.0.1
FE_HOST_PORT=5176
VITE_APP_NAME="DAMap Application"
VITE_APP_SUBTITLE="Application Boilerplate"
VITE_DEFAULT_MAP_EXTENT=6800000,2700000,8600000,4500000
```

By default only the host can access the published frontend port. To allow access from other machines deliberately, select the required interface or `FE_BIND_IP=0.0.0.0` and configure the firewall and HTTPS reverse proxy appropriately.

The Dockerfile fixes `VITE_AUTH_MODE=server`, `VITE_MAP_ENDPOINT=/api` and the base API URLs to empty strings; it also retains compatible older endpoint variables. Your AppBootstrap already uses relative service bases for production. The Nginx route and compiled endpoint must agree.

Vite injects these public app options into the static bundle at build time. Changing a runtime Compose environment file without rebuilding cannot change the compiled frontend. The optional browser mapping key, if any, must be restricted appropriately; never place server credentials or secret API keys in build args. Local environment files and Git metadata are excluded from the build context.

Validate Compose configuration and start the service:

```powershell
docker compose --env-file .env.docker.local config
docker compose --env-file .env.docker.local up -d --build
docker compose --env-file .env.docker.local ps
```

The frontend is available at `http://127.0.0.1:5176` with the default binding. Unlike npm run dev, this is a server-authenticated build: it must not offer the local administrator bypass.

## 4. Verify Nginx and backend connectivity

```powershell
docker compose --env-file .env.docker.local exec frontend nginx -t
curl.exe -i http://127.0.0.1:5176/healthz
curl.exe -i http://127.0.0.1:8998/ping
docker compose --env-file .env.docker.local exec frontend curl -i http://host.docker.internal:8998/ping
curl.exe -i http://127.0.0.1:5176/api/ping
```

Substitute a known accessible DAMapQL endpoint if `/ping` is not implemented. Direct host, in-container and proxied responses should agree for the selected backend route. Verify a known media path, a protected API (check that unauthorized access is rejected), login and refresh of a React application route separately. Nginx health alone does not prove DAMapQL is healthy.

For a publicly accessible deployment, use HTTPS, configure appropriate firewall rules, and ensure DAMapQL validates tokens, permissions and other request requirements. If a TLS proxy is placed before this Nginx container, coordinate the public Host and trusted forwarding headers across both proxy layers and configure backend proxy trust for the actual trusted proxies. Do not trust arbitrary client-supplied forwarded headers. The supplied HTTP listener is a frontend deployment component, not a complete TLS/security perimeter.

## 5. Update deployment

After pulling application changes, restore the pinned DAMap version:

```powershell
git pull
git submodule update --init --recursive
docker compose --env-file .env.docker.local up -d --build
```

Rebuild when client build variables, Nginx configuration, application code or library commit change. Review and commit lockfile updates if dependencies have changed. To stop:

```powershell
docker compose --env-file .env.docker.local down
```

This stops the frontend project only, not the separately managed DAMapQL service.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Build cannot find package-lock.json | Generate and commit the matching root lockfile after initializing DAMap. |
| Build cannot find local damap file package | Run `git submodule update --init --recursive`; check .dockerignore. |
| ERESOLVE / dependency mismatch | Review current DAMap peer ranges and host lockfile, then update them intentionally. |
| Nginx 502 on `/api/` or `/media/` | DAMapQL isn't reachable at host.docker.internal:8998; check listening address, service, mapped host port and firewall. |
| API 404 but backend responds | Check whether backend routes are unprefixed (trailing slash on proxy_pass) or mounted under /api (no trailing slash). |
| Browser API calls reach :8998 directly | Check production base URL handling and Vite build args; rebuild and check the network tab. |
| Navigation refresh gives 404 | Verify the SPA try_files fallback and that the built index exists. |
| Client receives login HTML instead of API JSON | Check request path and proxy location; /api/ must not fall through to the SPA. |
| Port 5176 already occupied | Change FE_HOST_PORT in .env.docker.local and recreate the service. |
| Frontend opens locally but not remotely | Default publish binding is 127.0.0.1; configure external access intentionally, with TLS and firewall restrictions. |
| Large upload fails | The existing 200M Nginx limit is retained; check both proxy and backend limits, timeouts and storage. |
| UI remains stale after config change | Vite uses build-time public configuration; rebuild instead of only restarting the container. |

## References

- [Nginx proxy_pass and URI handling](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass)
- [Docker Compose networking and host-gateway](https://docs.docker.com/compose/how-tos/networking/)
- [Docker build arguments](https://docs.docker.com/build/building/variables/)
- [Vite environment variables and modes](https://vite.dev/guide/env-and-mode)
