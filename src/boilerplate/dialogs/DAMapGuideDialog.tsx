import { Alert, Stack, Typography } from "@mui/material";
import GuideDialog, { type GuideDialogProps } from "../components/GuideDialog";
import GuideCode from "../components/GuideCode";
import GuideFlow from "../components/GuideFlow";
import CustomToolsGuide from "../components/CustomToolsGuide";
import MapLayersGuide from "../components/MapLayersGuide";
import MapCustomizationGuide from "../components/MapCustomizationGuide";
import GridImplementationGuide from "../components/GridImplementationGuide";

const mapPage = `import MapView from "@damap/components/map/MapView";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";

export default function MapPage() {
    const { outletHeight } = useLayoutVM({
        title: "Map Workspace",
        footerMode: "hidden",
    });

    return <MapView height={outletHeight} isMap />;
}`;

const mapModes = `// New map (no saved DAMap map or DA layer request)
<MapView height="600px" />

// Restore a saved map from DAMapQL
<MapView height="600px" isMap uuid={mapUUID} />

// Load a single backend-managed DA layer
<MapView height="600px" isMap={false} uuid={layerUUID} />`;

const mapAccess = `import { useEffect } from "react";
import { Button } from "@mui/material";
import MapView from "@damap/components/map/MapView";
import { useMapVM } from "@damap/hooks/MapVMContext";

function MapControls() {
    const mapVM = useMapVM();

    useEffect(() => {
        let active = true;

        void mapVM.whenReady().then(vm => {
            if (active) vm.zoomToMapExtent();
        }).catch((error: unknown) => {
            if (active) console.error("Map initialization failed", error);
        });

        return () => { active = false; };
    }, [mapVM]);

    return (
        <Button onClick={() => {
            if (mapVM.isInit && mapVM.getMap()?.getTarget()) {
                mapVM.zoomToMapExtent();
            }
        }}>
            Reset extent
        </Button>
    );
}

export default function MapPage() {
    return (
        <MapView height="600px">
            <MapControls />
        </MapView>
    );
}`;

const mapEvents = `// Inside a component rendered under MapView:
const mapVM = useMapVM();

useEffect(() => {
    const handler = () => {
        // Update the application's map-ready state here.
    };

    mapVM.on("mapReady", handler);

    // Handle a map that was already initialized and attached.
    if (mapVM.isInit && mapVM.getMap()?.getTarget()) {
        handler();
    }

    return () => mapVM.off("mapReady", handler);
}, [mapVM]);`;

export default function DAMapGuideDialog(props: GuideDialogProps) {
    return (
        <GuideDialog {...props} title="DAMap Implementation Guide" tabs={[
            {
                label: "Architecture",
                content: (
                    <Stack spacing={2.5}>
                        <Typography color="text.secondary">
                            MapView is the React entry point. It creates the MapVMProvider
                            and the UI references required by the central map controller.
                        </Typography>
                        <GuideFlow steps={[
                            { title: "Application portal page", description: "Hosts the map workspace" },
                            { title: "MapView", description: "Composes the map, drawers and dialogs" },
                            { title: "MapVMProvider", description: "Provides the map-specific MapVM instance" },
                            { title: "MapVM", description: "Coordinates OpenLayers and the map managers" },
                        ]} branches={[
                            { title: "MapPanel", description: "Initializes and attaches OpenLayers" },
                            { title: "LayerManager", description: "DA layers, overlays and registry" },
                            { title: "Map managers", description: "Tools, selection, drawers, tables and analytics" },
                        ]} />
                        <Alert severity="info">
                            Local sign-in does not require DAMapQL. New maps and client-side overlays
                            can be developed locally, although external basemaps may still use the
                            network. Saved maps and backend-managed DA layers need backend services.
                        </Alert>
                    </Stack>
                ),
            },
            {
                label: "Embedding",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Embed MapView in a portal page</Typography>
                        <Typography color="text.secondary" variant="body2">
                            Give the map a resolved height, using the layout outlet for full-workspace pages.
                            Do not add another MapVMProvider around MapView. Use the Customization tab
                            to hide the default toolbar and add custom map controls.
                        </Typography>
                        <GuideCode label="MapPage.tsx" code={mapPage} />
                        <Typography variant="h6">Three initialization modes</Typography>
                        <GuideCode code={mapModes} />
                        <Alert severity="info">If using isMap=false, provide a valid layer UUID. A new map uses the configured extent and default base layer.</Alert>
                    </Stack>
                ),
            },
            {
                label: "MapVM",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Access MapVM from a child component</Typography>
                        <Typography variant="body2" color="text.secondary">
                            useMapVM must be called within the provider, for example in a child of
                            MapView. whenReady waits for initialization and attachment.
                        </Typography>
                        <GuideCode label="Map controls" code={mapAccess} />
                        <Typography variant="h6">Map lifecycle events</Typography>
                        <Typography variant="body2" color="text.secondary">
                            mapInit is emitted when the OpenLayers map is created; mapReady follows
                            target attachment. Map readiness is not a guarantee that every asynchronous
                            layer has finished loading. Unsubscribe on cleanup.
                        </Typography>
                        <GuideCode code={mapEvents} />
                    </Stack>
                ),
            },
            {
                label: "Layers",
                content: <MapLayersGuide />,
            },
            {
                label: "Custom Tools",
                content: <CustomToolsGuide />,
            },
            {
                label: "Customization",
                content: <MapCustomizationGuide />,
            },
            {
                label: "Grid Implementation",
                content: <GridImplementationGuide />,
            },
        ]} />
    );
}
