import { Alert, Box, Stack, Typography } from "@mui/material";
import GuideCode from "./GuideCode";
import GuideFlow from "./GuideFlow";

const pickPoint = `import { useEffect } from "react";
import { Button } from "@mui/material";
import { useMapVM } from "@damap/hooks/MapVMContext";
import type { OLMapBrowserEvent } from
    "@damap/components/map/manager/CustomToolManager";

const TOOL_ID = "myapp.pick-point";

export default function PickPointTool() {
    const mapVM = useMapVM();

    const activate = () => {
        if (!mapVM.isInit || !mapVM.getMap()?.getTarget()) {
            mapVM.showSnackbar("Map is not ready yet.");
            return;
        }

        mapVM.tools.activateCustomExclusive(
            TOOL_ID,
            (on) => {
                on("singleclick", (event: OLMapBrowserEvent) => {
                    const coordinate = event.coordinate;
                    // Pass the coordinate to your application logic.
                    mapVM.tools.offCustomTool(TOOL_ID);
                    mapVM.showSnackbar("Point: " + coordinate.join(", "));
                });
            },
            "crosshair",
            {
                message: {
                    text: "Click a point on the map",
                    severity: "info",
                },
            }
        );
    };

    useEffect(() => {
        return () => {
            // Do not reset the cursor of a replacement tool.
            if (mapVM.tools.countCustom(TOOL_ID) > 0) {
                mapVM.tools.offCustomTool(TOOL_ID);
            }
        };
    }, [mapVM]);

    return <Button onClick={activate}>Pick point</Button>;
}`;

const mountTool = `// In your map workspace page:
import MapView from "@damap/components/map/MapView";
import PickPointTool from "../tools/PickPointTool";

export default function WorkspacePage() {
    return (
        <MapView height="600px">
            <PickPointTool />
        </MapView>
    );
}`;

const identifyLauncher = `// Simplified from DAMap's Identifier control.
// Inside a map-aware toolbar component:
const mapVM = useMapVM();
const mountCounter = useRef(0);
const drawerRef = mapVM.getRightDrawerRef();

const handleClick = () => {
    const drawer = drawerRef?.current;
    if (!drawer) return;

    mapVM.tools.offCustomTool("identify");
    mountCounter.current += 1;

    drawer.setContent(
        "Identify Feature",
        <IdentifyResult key={mountCounter.current} />,
        true
    );
    drawer.openDrawer();
};`;

const identifyPanel = `// Simplified IdentifyResult lifecycle.
// displayFeatureInfo and cleanupTemporaryState are stable,
// panel-owned callbacks (the real panel also clears highlights).
useEffect(() => {
    mapVM.tools.activateCustomExclusive(
        "identify",
        (on) => on("singleclick", displayFeatureInfo),
        "crosshair",
        {
            message: {
                text: "Click on layer feature to get its info",
                severity: "info",
            },
            esc: {
                enabled: true,
                onEsc: () => {
                    cleanupTemporaryState();
                    mapVM.getRightDrawerRef()?.current?.closeDrawer();
                },
            },
        }
    );

    return () => {
        cleanupTemporaryState();
        if (mapVM.tools.countCustom("identify") > 0) {
            mapVM.tools.offCustomTool("identify");
        }
    };
}, [mapVM, displayFeatureInfo, cleanupTemporaryState]);`;

const toolApis = [
    {
        name: "activateCustomExclusive(id, armer, cursor?, options?)",
        description: "Replace existing manager-registered custom handlers, register the new handlers, set the cursor and enable Escape cancellation by default. Use for interactive application tools.",
    },
    {
        name: "onCustomTool(type, id, handler, options?)",
        description: "Register an individual map event under a tool ID without replacing other registered handlers. It does not independently establish exclusive activation.",
    },
    {
        name: "offCustomTool(id, resetCursor?)",
        description: "Remove all registered listeners for that tool and its message. Cursor reset defaults to true; avoid resetting a newer tool's cursor during cleanup.",
    },
    {
        name: "countCustom(id?)",
        description: "Count registered listeners for one tool or all tools. This is not a complete editing-session or active-tool state store.",
    },
];

export default function CustomToolsGuide() {
    return (
        <Stack spacing={2.5}>
            <Stack spacing={0.75}>
                <Typography variant="h6">Build application-specific map tools</Typography>
                <Typography variant="body2" color="text.secondary">
                    Keep custom controls, editing panels, geometry operations and business rules
                    in the application. Use MapVM and its CustomToolManager to connect them
                    to the map without modifying the DAMap library.
                </Typography>
            </Stack>

            <GuideFlow steps={[
                { title: "Tool control", description: "Toolbar button or application action launches the tool" },
                { title: "Tool or panel", description: "Owns the interaction, temporary UI state and domain logic" },
                { title: "MapVM.tools", description: "CustomToolManager registers map events and manages their lifecycle" },
                { title: "OpenLayers map", description: "Provides click, pointer and rendering events" },
            ]} />

            <Typography variant="h6">1. Create a simple custom tool</Typography>
            <Typography variant="body2" color="text.secondary">
                Place a map-aware tool under MapView. Assign a unique ID within the map,
                check readiness before activation, and register the required events.
                This example picks one coordinate and then stops; Escape cancels the pick.
                The coordinate is in the map's coordinate system.
            </Typography>
            <GuideCode label="tools/PickPointTool.tsx" code={pickPoint} />
            <GuideCode label="pages/WorkspacePage.tsx" code={mountTool} />

            <Typography variant="h6">2. Create a panel-based tool</Typography>
            <Typography variant="body2" color="text.secondary">
                For tools with parameters, results or multiple steps, separate the launcher
                from the panel. DAMap's Identifier follows this pattern: the toolbar opens
                IdentifyResult in the right drawer, and the panel owns singleclick handling.
                A new key remounts the panel when the user launches Identify again.
            </Typography>
            <GuideCode label="Identifier — launcher pattern" code={identifyLauncher} />
            <GuideCode label="IdentifyResult — activation and cleanup pattern" code={identifyPanel} />
            <Typography variant="body2" color="text.secondary">
                The panel excerpt illustrates the lifecycle, not a replacement for the existing
                IdentifyResult implementation. In an application panel, keep event handlers
                stable and clean up selection, highlights and pending work when the tool ends.
            </Typography>

            <Typography variant="h6">3. CustomToolManager API</Typography>
            <Stack spacing={1.25}>
                {toolApis.map(({ name, description }) => (
                    <Box key={name} sx={{ p: 1.5, border: 1, borderColor: "divider", borderRadius: 2 }}>
                        <Typography component="div" variant="subtitle2" color="primary.main"
                            sx={{ fontFamily: "monospace", overflowWrap: "anywhere" }}>
                            {name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {description}
                        </Typography>
                    </Box>
                ))}
            </Stack>
            <Typography variant="body2" color="text.secondary">
                Use mapVM.tools directly to supply the fourth argument, including the
                message and esc options. The MapVM activateCustomExclusive convenience
                method accepts only the first three arguments. Browser events include
                click, singleclick, dblclick, pointermove and pointerdrag.
            </Typography>

            <Typography variant="h6">4. Extend the pattern for editing tools</Typography>
            <Typography component="div" variant="body2" color="text.secondary">
                Cadastral applications can use the same pattern for parcel selection,
                split and merge wizards, vertex editing, measuring and geometry validation.
                Separate each tool's control or panel from its geometry and domain services.
            </Typography>
            <Alert severity="warning">
                Exclusive activation only replaces listeners registered through CustomToolManager.
                It does not remove native OpenLayers Draw, Modify or Snap interactions,
                temporary overlays, selections or pending requests. Escape invokes onEsc,
                but switching tools or calling offCustomTool does not invoke it. For advanced
                editing, use a shared application-owned cleanup routine for Cancel, completion,
                unmount and tool replacement. Cancel the previous editing session before
                activating the next one, and ignore stale asynchronous results.
            </Alert>
            <Alert severity="info">
                Client-side tools can operate without DAMapQL if the necessary geometry
                and layers are available locally. Backend operations still need their
                configured services and server-side authorization.
            </Alert>
        </Stack>
    );
}
