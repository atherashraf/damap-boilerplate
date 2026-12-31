# DAMap Developer Guides

This guide accompanies the DAMap application boilerplate. The in-app developer
homepage contains Getting Started, the Portal Creation Guide, and four extension
guides: DAMap, Workflow, Reactive State Management, and Framework Development.

The guides are part of the **host** application. They are examples and documentation,
not additional features registered in the DAMap framework. The entire
`src/boilerplate/` directory may be removed after replacing the host HomePage.

## 1. Start a new application

Initialize the pinned DAMap submodule before installing the local npm dependency.

```powershell
git submodule update --init --recursive
git submodule status
npm ci
Copy-Item .env.example .env.development.local
npm run dev
```

Use Node 24 to match the supplied Dockerfile. Only copy the environment example
if the destination does not already exist. If you intentionally changed package
dependencies or the library revision, run npm install and commit the resulting lockfile.

| Location | Responsibility |
| --- | --- |
| `.env.development.local` | Development identity, backend, extent and authentication |
| `src/app/AppBootstrap.ts` | Initialize DAMap, create AppVM, register portals |
| `src/app/AppRoutes.tsx` | Render public, authenticated and registered portal routes |
| `src/vm/AppVM.ts` | Host application state and coordination |
| `src/theme/AppTheme.ts` | MUI light and dark themes |
| `src/portals/` | Domain-specific portal configuration, view models and pages |
| `src/libs/damap/` | Official reusable DAMap source, tracked as a Git submodule |
| `src/libs/damap_update/` | Proposed reusable framework improvements |

See [Application Bootstrap](app_bootstrap_README.md), [Installation](../INSTALL.md)
and [Deployment](../DEPLOYMENT.md) for full configuration references.

Local authentication is a development convenience only. It creates a synthetic
identity without DAMapQL credentials. The default production build is server
authenticated. Do not rely on local authentication to authorize backend requests
or to implement production offline login.

## 2. Create an application portal

Use a static portal first. Create the page, configuration and controller.

```text
src/portals/myPortal/
├── MyPortalConfig.tsx
├── MyPortalVM.ts
└── pages/
    └── Dashboard.tsx
```

- Define a unique portal key and base path.
- Use unique page keys and paths beneath the portal path.
- Declare page access and landing configuration in PortalConfig.
- Extend PortalVM to provide the application-specific controller.
- Register the controller once in AppBootstrap after AppVM is registered.
- Use the dynamic AppRoutes mechanism rather than duplicating routes.
- Use stable page keys for navigation. Test the authorized landing path.

The in-app Portal Creation Guide contains the complete static portal example.
Workflow portals extend that architecture with workflow configuration and
backend-provided runtime state.

## 3. DAMap implementation

### Embed MapView

```tsx
import MapView from "@damap/components/map/MapView";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";

export default function MapPage() {
    const { outletHeight } = useLayoutVM({
        title: "Map",
        footerMode: "hidden",
    });

    return <MapView height={outletHeight} />;
}
```

MapView creates the map context and associated UI. Do not create a second
MapVMProvider around it. Use useMapVM from a component that is rendered under
MapView. Wait for the map to be initialized and attached before executing commands.

A new client-side map does not require a saved map UUID. Saved maps and managed
DA layers require an available authorized backend. External basemaps may also
need network access.

### MapVM readiness and events

Use the existing map readiness and event contract:

```tsx
// Inside a map-aware component:
const mapVM = useMapVM();

useEffect(() => {
    const handler = () => {
        // Read initialized map state.
    };

    mapVM.on("mapReady", handler);
    if (mapVM.isInit && mapVM.getMap()?.getTarget()) {
        handler();
    }

    return () => mapVM.off("mapReady", handler);
}, [mapVM]);
```

Alternatively, use `await mapVM.whenReady()` in async commands,
handling failure and ignoring results after a component unmounts.
Map readiness is not a guarantee that all asynchronous layers are loaded.

### Layer management

| Layer / data source | Intended use |
| --- | --- |
| Basemap | Background map or imagery |
| DA layer | Backend-managed dataset referenced by UUID |
| Local vector data | Host-imported or created geometry, represented by a supported map layer |
| Overlay | Client-side geometry, previews and other overlay representations |
| WMS | Rendered images from an external service |
| WFS | Features from an external vector service |
| Selection / temporary layer | Transient tool output and highlights |

A common pattern is to load geometry through a host loader and register the
result using MapVM:

```ts
await mapVM.whenReady();
mapVM.createOverlayLayer("boundary", geoJSON, "Boundary");
// Later, remove the overlay you own:
mapVM.removeOverlayLayer("boundary");
```

For DA layers, use a backend-authorized UUID and only call the service in
server mode:

```ts
await mapVM.addDALayer({
    uuid: layerUUID,
    visible: true,
    groupName: "Application Layers",
});
```

The snippets assume the variables are provided by the application and use the
public API in the current library revision. Shapefile, raster, database and
other import/export adapters belong in the application unless intentionally
implemented as reusable DAMap capabilities. Validate the data format, CRS,
geometry, layer registry identity and permissions. Consult the installed
library for WMS and WFS options and supported layer kinds. Do not bypass the
registry for layers that should be available to DAMap layer controls.

### Layer of Interest

Use LOISelector to choose the working layer. LOI is independent of visibility
and feature selection.

```ts
const layerId = mapVM.getLayerOfInterest();
if (!layerId) return;

const record = mapVM.getLayerRecord(layerId);
if (!record) return;

// Check the source, geometry, permission and operation here.
```

Keep the working layer selector and Contents / layer switcher accessible
during editing. Validate the target again when a layer is removed or replaced.
Do not assume every layer is editable because it renders on the map.

### Toolbar customization

The default DAMap toolbar is appropriate for standard GIS pages. Applications
requiring a custom toolbar or ribbon can hide the default one:

```tsx
<MapView height={outletHeight} toolbarMode="none">
    <ApplicationToolbar />
</MapView>
```

The ApplicationToolbar is a host component. Use the updated DAMap revision
that supports toolbarMode. The MapView child area provides map context, but
your application is responsible for ribbon layout and sizing.

Example complete toolbar component (requires the updated DAMap library and
the existing LOISelector control):

```tsx
import { Button, Paper, Stack } from "@mui/material";
import { useMapVM } from "@damap/hooks/MapVMContext";
import LOISelector from
    "@damap/components/map/toolbar/controls/LOISelector";

export default function ApplicationToolbar() {
    const mapVM = useMapVM();

    const resetExtent = () => {
        if (!mapVM.isInit || !mapVM.getMap()?.getTarget()) return;
        mapVM.zoomToMapExtent();
    };

    const attributes = () => {
        if (!mapVM.isInit || !mapVM.getMap()?.getTarget()) return;
        if (!mapVM.canOpenAttributeTable()) {
            mapVM.showSnackbar("Select a supported layer first.");
            return;
        }
        mapVM.openAttributeTable();
    };

    return (
        <Paper variant="outlined" sx={{ p: 1 }}>
            <Stack direction="row" spacing={1}
                sx={{ alignItems: "center", flexWrap: "wrap" }}>
                <LOISelector />
                <Button onClick={resetExtent}>Reset extent</Button>
                <Button onClick={attributes}>Attributes</Button>
            </Stack>
        </Paper>
    );
}
```

Use a single MapVM for all toolbar groups. Use existing map controls, layer
switcher, drawer references, style manager, selection and attribute table APIs.
Do not depend on the default toolbar reference after hiding that toolbar.
A native OpenLayers interaction is not automatically cancelled when a toolbar
is hidden or its tab changes.

### Custom tools and panels

CustomToolManager manages registered map events, tool IDs, cursors, messages
and Escape cancellation. Use application-owned launchers and panels. For the
full point-picking and Identifier lifecycle examples open the Custom Tools tab.

For a panel, use the existing drawer reference:

```tsx
const drawer = mapVM.getRightDrawerRef()?.current;
if (drawer) {
    drawer.setContent("Application tools", <ApplicationToolPanel />, true);
    drawer.openDrawer();
}
```

ApplicationToolPanel is supplied by the host. Establish a common cleanup
routine for completion, cancellation, replacement and unmount. Remove native
Draw / Modify / Snap interactions, transient overlays and listeners, and
invalidate stale asynchronous work. CustomToolManager exclusive activation
alone does not clean up native interactions or invoke every previous tool's
completion callback.

Advanced geometry editing, QC, hydraulic analysis, and other domain
algorithms remain in the application. Add reusable framework features only
after the public API is agreed and stable.

### Grid implementation

ChangeList lives at `@damap/components/grid/ChangeList.tsx`. Define columns
and rows, including a stable numeric rowId and a unique primary key.

```tsx
<ChangeList
    columns={columns}
    data={rows}
    pkColName="id"
    isEditable={false}
    isSelectable={true}
    tableHeight={400}
/>
```

Use ChangeListHandle to retrieve the selected row, renderCell for status chips,
renderRowActions and onRowDoubleClick for application commands. The Grid
Implementation tab contains a working read-only example, editable mode and
toolbar actions. Editable mode needs its configured API and authorized save
endpoint. Revalidate key and selection when data reloads. Read-only mode is not
a substitute for backend access control.

## 4. Workflow implementation

Use WorkflowPortalConfig and a registered PortalVM to connect domain pages
with a backend workflow definition. The backend provides accessible states,
instances and permitted transitions. The host owns domain validation and
authorized execution, then reloads both domain data and the workflow instance.

Use the existing WorkflowStatusChip, WorkflowActions and WorkflowTimeline.
Do not execute a transition again simply because the refresh failed. Handle
required comments and verification through the intended backend policy.

The in-app Workflow Implementation Guide contains the existing reference
configuration and runtime component examples. Workflow-backed portals are
server-dependent unless intentionally wired to test doubles.

## 5. Reactive state management

| Requirement | Mechanism |
| --- | --- |
| Temporary dialog and input state | useState |
| Access a stable shared instance | Context |
| Observe AppVM and PortalVM snapshots | useSyncExternalStore |
| Listen to map lifecycle and events | useEffect with on/off |

```tsx
const appVM = useAppVM();

useSyncExternalStore(
    appVM.subscribePortals,
    appVM.getPortalSnapshot,
    appVM.getPortalSnapshot
);
const portals = appVM.getPortalVMs();
```

Stable subscribe functions must return unsubscribe functions. Snapshots must
remain stable until state changes. Use the existing view model contract rather
than maintaining duplicate state with effects. The Reactive State Management
Guide provides a simple standalone store and event-subscription examples.

## 6. Contributing back to DAMap

Application developers can propose reusable changes under
`src/libs/damap_update/`. Record the base library commit:

```powershell
git -C src/libs/damap rev-parse HEAD
```

Preserve the library-relative structure, make the imports explicit, include
tests and describe compatibility considerations. The `@damap_update` alias
does **not** automatically replace existing imports in the official library.
Avoid duplicating core contexts and service singletons. For coordinated core
changes, prepare a library branch or patch for review instead.

The supplied test configs exclude `src/libs/**`; to place tests inside
damap_update, narrow that exclusion to `src/libs/damap/**` in both Vitest
configs and the test TypeScript config. Otherwise use host-side tests.

Maintainers publish approved changes to the official DAMap repository first.
Use the root script `./submodule-v1.bat` in Windows for deliberate
development and upgrades. Do not force-push. After updating the host, switch
approved proposed imports back to @damap, remove the integrated proposals,
validate and commit the updated submodule reference and lockfile.

## 7. Test and deploy

```powershell
npm run lint
npm run test
npm run build
```

For backend integration, prepare a non-production test environment as
described in [Testing](../src/test/test_readme.md), then run
`npm run test:integration`. Check local sign-in, server authentication,
routes, map commands and both themes as applicable.

Docker and Nginx serve the production frontend; requests to /api/ and
/media/ are proxied to DAMapQL on port 8998 according to the supplied
topology. See [Deployment](../DEPLOYMENT.md) for prefix handling and
backend reachability. Do not confuse the development local-login mode with a
production standalone authentication implementation.

## 8. Keep the boilerplate reusable

Change the application HomePage when the guide is no longer needed, and
remove src/boilerplate only when it is no longer imported. Retain this
document as a development reference. Keep user-facing functionality, tools
and domain-specific portals in the host. Share only reusable DAMap
improvements through the framework contribution process.
