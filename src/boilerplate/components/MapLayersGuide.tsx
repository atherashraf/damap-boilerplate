import { Alert, Box, Stack, Typography } from "@mui/material";
import GuideCode from "./GuideCode";
import GuideFlow from "./GuideFlow";

const overlay = `// In a map-aware async handler (geoJSON is an IGeoJSON value):
await mapVM.whenReady();

mapVM.createOverlayLayer("boundary", geoJSON, "Boundary");

// When the application no longer needs its own overlay:
mapVM.removeOverlayLayer("boundary");`;

const server = `import { isLocalAuthMode } from "@damap/config";

// Inside an async map-aware handler:
if (isLocalAuthMode()) {
    mapVM.showSnackbar("DA layers require server mode.");
    return;
}

await mapVM.whenReady();
await mapVM.addDALayer({
    uuid: layerUUID,
    visible: true,
    groupName: "Application Layers",
});

// Later, in an explicit removal handler:
mapVM.removeDALayer(layerUUID);`;

const workingLayer = `// Inside a map-aware tool handler, after readiness:
const layerId = mapVM.getLayerOfInterest();
if (!layerId) {
    mapVM.showSnackbar("Select a layer of interest first.");
    return;
}

const record = mapVM.getLayerRecord(layerId);
if (!record) {
    mapVM.showSnackbar("The selected layer is not available.");
    return;
}

// Validate layer kind, geometry type and editing permission
// in your domain tool before operating on this record.`;

const registry = `// Inside a map-aware control or handler:
const manager = mapVM.getLayerManager();
const daLayers = mapVM.getLayersByKind("da");
const overlays = mapVM.getLayersByKind("overlay");
const wmsLayers = mapVM.getLayersByKind("wms");
const wfsLayers = mapVM.getLayersByKind("wfs");

// Read these values again when the relevant layer state changes.`;

const types = [
    { title: "Basemap", detail: "Background context such as imagery or map tiles. May need network access; do not treat it as an editable dataset." },
    { title: "DA layer", detail: "A DAMapQL-managed dataset referenced by UUID; use the configured backend and its access rules." },
    { title: "Local data / overlay", detail: "Load or create geometry in the host, then register a supported map layer; it can work without DAMapQL." },
    { title: "WMS", detail: "External rendered map images. A WMS image is not a client-side editable vector feature collection." },
    { title: "WFS", detail: "External vector features. Validate schema, CRS, service permissions and editing support." },
    { title: "Selection / temporary layers", detail: "Transient highlights, previews and tool output. Keep them separate from persistent datasets and clean them up when finished." },
];

export default function MapLayersGuide() {
    return (
        <Stack spacing={2.5}>
            <Typography variant="h6">1. Distinguish the data source from its map layer</Typography>
            <GuideFlow steps={[
                { title: "Data source", description: "Local file, geometry, external service or DAMapQL dataset" },
                { title: "Application loader", description: "Reads data and validates schema, geometry and CRS" },
                { title: "MapVM / LayerManager", description: "Registers and manages the supported layer" },
                { title: "OpenLayers", description: "Renders features, tiles or images" },
            ]} />
            <Stack spacing={1}>
                {types.map(({ title, detail }) => (
                    <Box key={title} sx={{ p: 1.5, border: 1, borderColor: "divider", borderRadius: 2 }}>
                        <Typography variant="subtitle2">{title}</Typography>
                        <Typography variant="body2" color="text.secondary">{detail}</Typography>
                    </Box>
                ))}
            </Stack>
            <Typography variant="h6">2. Load local geometry</Typography>
            <GuideCode label="Client-side GeoJSON overlay" code={overlay} />
            <Typography variant="body2" color="text.secondary">
                For Shapefile, GeoJSON, database or raster inputs, implement an application
                loader or use a compatible data adapter. Convert data to the form expected by
                the selected layer API and explicitly handle its coordinate reference system.
                A local file is not automatically a DA layer, and an overlay is not automatically
                persistent. Keep file import, export and project persistence in the host.
            </Typography>
            <Typography variant="h6">3. Load a backend-managed DA layer</Typography>
            <GuideCode label="Server-only layer loading" code={server} />
            <Typography variant="body2" color="text.secondary">
                The layerUUID is supplied by the authorized backend catalog.
                createWMSLayer and createWFSLayer are also available via MapVM; consult the
                installed library for the current options, service URLs, projections and
                credentials. Do not assume that external services are available offline.
            </Typography>
            <Typography variant="h6">4. Inspect the layer registry</Typography>
            <GuideCode code={registry} />
            <Typography variant="body2" color="text.secondary">
                The registry links layer identifiers to their map representations.
                Prefer MapVM and LayerManager operations over directly inserting or removing
                OpenLayers layers that need to appear in DAMap's Contents panel, LOI selection
                and style controls. Use stable unique IDs and retain group and title metadata.
            </Typography>
            <Typography variant="h6">5. Use Layer of Interest (LOI)</Typography>
            <GuideCode label="Resolve the current working layer" code={workingLayer} />
            <Typography variant="body2" color="text.secondary">
                LOI identifies the target layer for operations such as identify, selection,
                attribute tables and editing. Selecting LOI is not the same as showing a layer
                or selecting features within it. Reuse DAMap's LOISelector to keep controls
                synchronized. If the layer is removed, revalidate the target before starting
                or completing a tool.
            </Typography>
            <Alert severity="warning">
                Do not infer editability from layer visibility, geometry type or the local
                administrator identity alone. Validate the operation against the actual data
                source and application permissions. For editing, preserve a clear boundary
                between preview geometry, committed geometry and the persistence operation.
            </Alert>
        </Stack>
    );
}
