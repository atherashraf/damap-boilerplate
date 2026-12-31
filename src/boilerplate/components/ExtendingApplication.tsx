import { useState } from "react";
import { Box, Divider, Stack, Typography } from "@mui/material";
import MapOutlined from "@mui/icons-material/MapOutlined";
import AccountTreeOutlined from "@mui/icons-material/AccountTreeOutlined";
import CodeRounded from "@mui/icons-material/CodeRounded";
import SyncRounded from "@mui/icons-material/SyncRounded";
import GuideCard from "./GuideCard";
import DAMapGuideDialog from "../dialogs/DAMapGuideDialog";
import WorkflowGuideDialog from "../dialogs/WorkflowGuideDialog";
import SyncExternalStoreGuideDialog from "../dialogs/SyncExternalStoreGuideDialog";
import FrameworkGuideDialog from "../dialogs/FrameworkGuideDialog";

type ExtensionGuide = "map" | "workflow" | "state" | "framework";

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
                    Introduce spatial capabilities, configurable workflows and reactive view models when your application needs them. Learn how to maintain and extend the shared framework.
                </Typography>
            </Stack>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
                <GuideCard
                    title="DAMap Implementation"
                    icon={<MapOutlined fontSize="small" />}
                    description="Build interactive spatial workspaces with the DAMap map architecture."
                    topics={["Embed MapView and access MapVM", "Local, DA and external layers; Layer of Interest", "Custom tools, panels and editing lifecycle", "Custom toolbars and ribbons", "Reusable grids and record actions"]}
                    action={{ label: "View DAMap implementation guide", onClick: () => setGuide("map") }}
                />
                <GuideCard
                    title="Workflow Implementation"
                    icon={<AccountTreeOutlined fontSize="small" />}
                    description="Connect an application portal to configurable business workflows."
                    topics={["WorkflowPortalConfig", "Page access and visible states", "Workflow instances and allowed actions", "Status chips, transitions and audit history"]}
                    action={{ label: "View workflow portal guide", onClick: () => setGuide("workflow") }}
                />
                <GuideCard
                    title="Reactive State Management"
                    icon={<SyncRounded fontSize="small" />}
                    description="Use useSyncExternalStore to subscribe to AppVM and PortalVM and events to handle MapVM interactions. Keep temporary UI state in React."
                    action={{ label: "View reactive state management guide", onClick: () => setGuide("state") }}
                />
                <GuideCard
                    title="Framework Development"
                    icon={<CodeRounded fontSize="small" />}
                    description="Maintain the DAMap submodule, propose reusable enhancements through damap_update, test and publish framework changes."
                    topics={["Pinned submodule and deliberate upgrades", "Contributor review workflow", "Unit and integration validation"]}
                    action={{ label: "View framework development guide", onClick: () => setGuide("framework") }}
                />
            </Box>
            <DAMapGuideDialog open={guide === "map"} onClose={close} />
            <WorkflowGuideDialog open={guide === "workflow"} onClose={close} />
            <SyncExternalStoreGuideDialog open={guide === "state"} onClose={close} />
            <FrameworkGuideDialog open={guide === "framework"} onClose={close} />
        </Stack>
    );
}
