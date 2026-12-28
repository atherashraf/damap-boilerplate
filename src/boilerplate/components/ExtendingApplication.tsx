import { useState } from "react";
import { Box, Divider, Stack, Typography } from "@mui/material";
import MapOutlined from "@mui/icons-material/MapOutlined";
import AccountTreeOutlined from "@mui/icons-material/AccountTreeOutlined";
import SyncRounded from "@mui/icons-material/SyncRounded";
import GuideCard from "./GuideCard";
import DAMapGuideDialog from "../dialogs/DAMapGuideDialog";
import WorkflowGuideDialog from "../dialogs/WorkflowGuideDialog";
import SyncExternalStoreGuideDialog from "../dialogs/SyncExternalStoreGuideDialog";

type ExtensionGuide = "map" | "workflow" | "state";

export default function ExtendingApplication() {
    const [guide, setGuide] = useState<ExtensionGuide | null>(null);
    const close = () => setGuide(null);

    return (
        <Stack component="section" spacing={2}>
            <Divider />
            <Stack spacing={0.5}>
                <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                    Extending your application
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Introduce spatial capabilities, configurable workflows and reactive view models when your application needs them.
                </Typography>
            </Stack>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
                <GuideCard
                    title="DAMap Implementation"
                    icon={<MapOutlined fontSize="small" />}
                    description="Build interactive spatial workspaces with the DAMap map architecture."
                    topics={["Embed MapView", "Access MapVM and map readiness", "Load DA layers and overlay layers", "Build custom tools with CustomToolManager", "Use drawers and map controls"]}
                    action={{ label: "View DAMap implementation guide", onClick: () => setGuide("map") }}
                />
                <GuideCard
                    title="Workflow Implementation"
                    icon={<AccountTreeOutlined fontSize="small" />}
                    description="Connect an application portal to configurable business workflows."
                    topics={["WorkflowPortalConfig", "Page access and visible states", "Workflow instances and allowed actions", "Status chips, transitions and audit history"]}
                    action={{ label: "View workflow portal guide", onClick: () => setGuide("workflow") }}
                />
            </Box>
            <GuideCard
                title="Reactive State Management"
                icon={<SyncRounded fontSize="small" />}
                description="Use useSyncExternalStore to subscribe to AppVM and PortalVM and events to handle MapVM interactions. Keep temporary UI state in React."
                action={{ label: "View reactive state management guide", onClick: () => setGuide("state") }}
            />
            <DAMapGuideDialog open={guide === "map"} onClose={close} />
            <WorkflowGuideDialog open={guide === "workflow"} onClose={close} />
            <SyncExternalStoreGuideDialog open={guide === "state"} onClose={close} />
        </Stack>
    );
}
