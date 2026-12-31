import { Alert, Stack, Typography } from "@mui/material";
import GuideCode from "./GuideCode";
import GuideFlow from "./GuideFlow";

const toolbarModes = `// Use the standard DAMap toolbar (default).
<MapView height={outletHeight} />

// Hide only the standard toolbar; retain the map and its VM.
<MapView height={outletHeight} toolbarMode="none" />`;

const toolbar = `import { Button, Paper, Stack } from "@mui/material";
import { useMapVM } from "@damap/hooks/MapVMContext";
import LOISelector from
    "@damap/components/map/toolbar/controls/LOISelector";

export default function ApplicationToolbar() {
    const mapVM = useMapVM();

    const resetExtent = () => {
        if (!mapVM.isInit || !mapVM.getMap()?.getTarget()) {
            mapVM.showSnackbar("Map is not ready yet.");
            return;
        }
        mapVM.zoomToMapExtent();
    };

    const attributes = () => {
        if (!mapVM.isInit || !mapVM.getMap()?.getTarget()) {
            return;
        }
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
}`;

const page = `import MapView from "@damap/components/map/MapView";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";
import ApplicationToolbar from "../components/ApplicationToolbar";

export default function MapPage() {
    const { outletHeight } = useLayoutVM({
        title: "Map",
        footerMode: "hidden",
    });

    return (
        <MapView height={outletHeight} toolbarMode="none">
            <ApplicationToolbar />
        </MapView>
    );
}`;

const drawer = `// Inside a component under MapView:
const mapVM = useMapVM();

const openPanel = () => {
    const drawer = mapVM.getRightDrawerRef()?.current;
    if (!drawer) return;

    drawer.setContent(
        "Application tools",
        <ApplicationToolPanel />,
        true
    );
    drawer.openDrawer();
};`;

const managers = `// After the map is ready:
const layers = mapVM.getLayerManager();
const styles = mapVM.getLayerStyleManager();
const selection = mapVM.getSelectionLayer();

const left = mapVM.getLeftDrawerRef();
const right = mapVM.getRightDrawerRef();
const bottom = mapVM.getBottomDrawerRef();

// Only use default-toolbar controls when they are mounted.
const toolbar = mapVM.getMapToolbar();`;

const serverOnly = `import { isLocalAuthMode } from "@damap/config";

// In your application toolbar:
{!isLocalAuthMode() && (
    <ServerLayerPanel />
)}
// ServerLayerPanel is a host component, not a DAMap export.
// Do not initialize a server-only panel or service in local mode.`;

const structure = `src/portals/myPortal/pages/map/
├── MapPage.tsx
├── components/
│   ├── ApplicationToolbar.tsx
│   ├── ribbon/
│   │   ├── ApplicationRibbon.tsx
│   │   └── tabs/
│   │       ├── MapTab.tsx
│   │       ├── DataTab.tsx
│   │       └── EditTab.tsx
│   └── panels/
└── tools/`;

export default function MapCustomizationGuide() {
    return (
        <Stack spacing={2.5}>
            <Typography variant="h6">1. Select the toolbar appropriate for your application</Typography>
            <Typography variant="body2" color="text.secondary">
                Use DAMap's default toolbar for conventional web GIS pages. For a specialized
                map application, hide the default toolbar and compose a host-owned toolbar or
                ribbon from the same MapVM APIs. Keep toolbar visibility as a MapView option;
                keep actual map behavior in the view model.
            </Typography>
            <GuideCode label="MapView toolbar options" code={toolbarModes} />
            <GuideFlow steps={[
                { title: "Application page", description: "Chooses the toolbar and layout" },
                { title: "MapView", description: "Owns the map context and map UI" },
                { title: "Application toolbar or ribbon", description: "Uses the shared MapVM instance" },
                { title: "MapVM and managers", description: "Execute map commands and manage tools" },
            ]} />
            <Alert severity="info">
                toolbarMode="none" is supported by the updated DAMap library. Do not
                instantiate another MapVM or add a second MapVMProvider to obtain toolbar access.
                Hiding the toolbar does not automatically disable map interactions.
            </Alert>
            <Typography variant="h6">2. Compose an application toolbar</Typography>
            <GuideCode label="components/ApplicationToolbar.tsx" code={toolbar} />
            <GuideCode label="pages/MapPage.tsx" code={page} />
            <Typography variant="body2" color="text.secondary">
                The toolbar is rendered in the MapView child area and uses its context.
                For a full ribbon, organize groups and tabs within this component and account
                for their height in your workspace layout. Do not call useMapVM in the
                parent page before the provider is mounted. Check the installed MapView
                implementation for its child layout.
            </Typography>
            <Typography variant="h6">3. Keep the working layer and Contents accessible</Typography>
            <Typography variant="body2" color="text.secondary">
                Reuse LOISelector and the DAMap layer-switcher control (LayerSwitcherControl)
                in persistent map controls where appropriate. Keep layer visibility, styling,
                selection and editing tools available without forcing the user to leave the
                active editing tab. Additional shortcuts can call the same command; avoid
                creating separate map or editing state for each shortcut.
            </Typography>
            <Typography variant="h6">4. Open custom application panels</Typography>
            <GuideCode label="Right drawer — host-defined ApplicationToolPanel" code={drawer} />
            <Typography variant="body2" color="text.secondary">
                The example assumes ApplicationToolPanel has been implemented in the host.
                A panel that registers events must remove those events, temporary overlays,
                interactions and pending work on completion or unmount. Changing a ribbon
                tab must not unintentionally cancel an active tool unless that is an explicit
                application policy.
            </Typography>
            <Typography variant="h6">5. Reuse existing managers</Typography>
            <GuideCode code={managers} />
            <Typography variant="body2" color="text.secondary">
                Prefer existing identifiers, style controls, layer switcher, attribute tables
                and map tools. Access their public APIs rather than copying internal components.
                Do not depend on the default toolbar reference after hiding it; execute map
                operations through MapVM instead.
            </Typography>
            <Typography variant="h6">6. Gate server-dependent features</Typography>
            <GuideCode code={serverOnly} />
            <Alert severity="warning">
                Local sign-in does not create backend credentials. A local map may load
                client-side data; saved server maps, DA layer catalogs, backend data edits and
                server analytics need their configured services and authorization. Public or
                authorized external services can still require network access.
            </Alert>
            <Typography variant="h6">7. Organize a larger ribbon in the host</Typography>
            <GuideCode label="Suggested folder structure (optional)" code={structure} />
            <Typography variant="body2" color="text.secondary">
                Use only the folders your application needs. Keep a single source of truth for
                map state, and centralize editing-session lifecycle in a host-owned controller
                when several tools share that state. Reusable framework changes can be proposed
                separately; do not move domain-specific ribbon tabs into DAMap.
            </Typography>
        </Stack>
    );
}
