import { Alert, Stack, Typography } from "@mui/material";
import GuideDialog, { type GuideDialogProps } from "../components/GuideDialog";
import GuideCode from "../components/GuideCode";
import GuideFlow from "../components/GuideFlow";

const config = `import type { WorkflowPortalConfig } from "@damap/app/portals/PortalConfig";
import Inbox from "./pages/Inbox";
import Review from "./pages/Review";

export const datasetApprovalConfig: WorkflowPortalConfig = {
    portalKey: "dataset_approval",
    portalPath: "/dataset-approval",
    title: "Dataset Approval",
    description: "Review and approve datasets",
    workflowKey: "dataset_approval_workflow",
    preferredLandingPageKey: "inbox",
    routes: [
        {
            key: "inbox",
            path: "/dataset-approval/inbox",
            label: "Inbox",
            element: <Inbox />,
        },
        {
            key: "review",
            path: "/dataset-approval/review/:datasetId",
            label: "Review",
            element: <Review />,
            showInNav: false,
        },
    ],
};`;

const vm = `import PortalVM from "@damap/app/portals/PortalVM";
import { datasetApprovalConfig } from "./DatasetApprovalPortalConfig";

export default class DatasetApprovalPortalVM extends PortalVM {
    static readonly PORTAL_KEY = "dataset_approval";

    constructor() {
        super(datasetApprovalConfig);
    }
}`;

const registration = `// src/app/AppBootstrap.ts
import DatasetApprovalPortalVM from
    "@/portals/datasetApproval/DatasetApprovalPortalVM";
import { isLocalAuthMode } from "@damap/config";

// After AppVM is registered; skip in the serverless boilerplate.
export const datasetApprovalPortalVM = !isLocalAuthMode()
    ? appVM.registerPortalVM(new DatasetApprovalPortalVM())
    : undefined;`;

const pageAccess = `// In a portal page: portalVM is the registered PortalVM.
useSyncExternalStore(
    portalVM.subscribe,
    portalVM.getSnapshot,
    portalVM.getSnapshot
);

const hasAccess = portalVM.ready &&
    portalVM.canAccessPage("inbox");

const visibleStates = hasAccess
    ? portalVM.getVisibleStateKeys("inbox")
    : [];
const canCreate = hasAccess && portalVM.canCreate("inbox");

// Apply the visible state filter to authorized domain records.
// Do not interpret an empty state list as unrestricted access.
const visibleRecords = hasAccess
    ? records.filter(record => visibleStates.includes(record.status))
    : [];`;

const instanceLookup = `// In an async page loader, after portal initialization.
const instance = await portalVM.getInstance("dataset", datasetId);

// The service also exposes the underlying lookup:
// await workflowService.getInstanceByEntity(
//     "dataset", datasetId, "dataset_approval_workflow"
// );

if (!instance) {
    // Show that this entity has no workflow instance yet.
    return;
}

// The runtime components require instance.id,
// not datasetId or instance.entity_id.`;

const imports = `import {
    WorkflowStatusChip,
    WorkflowActions,
    WorkflowTimeline,
} from "@damap/app/workflow/portal";`;

const status = `<WorkflowStatusChip
    portalVM={portalVM}
    stateKey={instance.current_state}
/>`;

const actionComponent = `import { useState } from "react";
import { Stack } from "@mui/material";
import {
    WorkflowActions,
    WorkflowStatusChip,
    WorkflowTimeline,
    type WorkflowActionsProps,
    type WorkflowExecutor,
    type WorkflowRuntimePortal,
} from "@damap/app/workflow/portal";
import type { WorkflowInstanceResponse } from
    "@damap/app/workflow/services/workflow.types";

interface Props {
    portalVM: WorkflowRuntimePortal;
    instance: WorkflowInstanceResponse;
    pageKey: string;
    // Host-supplied authorized domain operation.
    executeDomainAction: WorkflowExecutor;
    reloadRecordAndInstance: () => Promise<void>;
    requestVerification?: WorkflowActionsProps["requestVerification"];
}

export default function WorkflowRecordPanel({
    portalVM, instance, pageKey, executeDomainAction,
    reloadRecordAndInstance, requestVerification,
}: Props) {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <Stack spacing={2}>
            <WorkflowStatusChip
                portalVM={portalVM}
                stateKey={instance.current_state}
            />
            <WorkflowActions
                portalVM={portalVM}
                instanceId={instance.id}
                pageKey={pageKey}
                refreshKey={refreshKey}
                onExecute={executeDomainAction}
                requestVerification={requestVerification}
                onSuccess={async () => {
                    try {
                        await reloadRecordAndInstance();
                    } finally {
                        setRefreshKey(value => value + 1);
                    }
                }}
            />
            <WorkflowTimeline
                portalVM={portalVM}
                instanceId={instance.id}
                pageKey={pageKey}
                refreshKey={refreshKey}
            />
        </Stack>
    );
}`;

const workflowOnly = `// Only when no separate domain operation is required:
const executeWorkflowOnly: WorkflowExecutor = ({
    instanceId, pageKey, request,
}) => portalVM.executeTransition(instanceId, pageKey, request);

// For approval, QC, editing or publication operations,
// instead pass the application's authorized domain executor.
// It must coordinate the business operation and transition,
// then return ExecuteTransitionResponse.`;

export default function WorkflowGuideDialog(props: GuideDialogProps) {
    return (
        <GuideDialog {...props} title="Workflow Portal Implementation Guide" tabs={[
            {
                label: "Architecture",
                content: (
                    <Stack spacing={2.5}>
                        <Typography color="text.secondary">
                            A workflow-driven portal associates application pages with a backend workflow.
                            States describe progress, transitions describe permitted actions, and each
                            domain record can have a workflow instance with its own history.
                        </Typography>
                        <GuideFlow steps={[
                            { title: "DAMapQL workflow engine", description: "Active definitions, states, transitions, permissions and audit history" },
                            { title: "WorkflowService", description: "Loads definitions, page permissions, instances and permitted actions" },
                            { title: "PortalVM + WorkflowPortalConfig", description: "Associates the workflow with the application pages" },
                            { title: "Application portal pages", description: "Render domain records, workspaces and review pages" },
                        ]} branches={[
                            { title: "WorkflowStatusChip", description: "State label and color" },
                            { title: "WorkflowActions", description: "Permitted actions and confirmation" },
                            { title: "WorkflowTimeline", description: "Audit history" },
                        ]} />
                        <Alert severity="info">
                            Requires a compatible DAMapQL backend and an active workflow definition.
                            Workflow definitions are maintained through DAMap Administration; this guide
                            covers consuming workflows in an application portal, not administration.
                        </Alert>
                    </Stack>
                ),
            },
            {
                label: "Portal configuration",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Associate the portal with a workflow</Typography>
                        <Typography color="text.secondary" variant="body2">
                            Define your React pages first. In the config, the workflowKey must match the
                            active backend definition, and page keys must match its page-access rules.
                            Workflow page permissions come from the backend.
                        </Typography>
                        <GuideCode label="DatasetApprovalPortalConfig.tsx" code={config} />
                        <GuideCode label="DatasetApprovalPortalVM.ts" code={vm} />
                        <GuideCode label="AppBootstrap.ts" code={registration} />
                        <Alert severity="warning">
                            Do not register a backend-dependent workflow portal in a serverless
                            local development session unless you supply the required mock services.
                        </Alert>
                    </Stack>
                ),
            },
            {
                label: "Page integration",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Access and visible states</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Use the registered PortalVM. Subscribe to its snapshot so your pages reflect
                            changes in session, active role and permissions. The example assumes domain
                            records with a status field; the backend must enforce record-level access.
                        </Typography>
                        <GuideCode label="Inside the inbox component" code={pageAccess} />
                        <Typography variant="h6">Retrieve the workflow instance</Typography>
                        <GuideCode label="Async page loader (entity ID → instance)" code={instanceLookup} />
                        <Typography variant="body2" color="text.secondary">
                            Handle loading, errors and missing instances. Do not display runtime controls
                            until a valid instance is available on an authorized page.
                        </Typography>
                    </Stack>
                ),
            },
            {
                label: "Workflow components",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Reuse the built-in components</Typography>
                        <GuideCode label="Public portal exports" code={imports} />
                        <Typography variant="subtitle2">Current status</Typography>
                        <GuideCode code={status} />
                        <Typography variant="subtitle2">Status, actions and audit timeline together</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Pass the registered portal VM and the loaded instance to this example
                            component. The parent supplies the domain executor and reload function.
                            WorkflowActions requires onExecute; it does not silently execute a transition.
                        </Typography>
                        <GuideCode label="WorkflowRecordPanel.tsx" code={actionComponent} />
                        <Alert severity="info">
                            WorkflowActions handles allowed actions, required comments and optional
                            verification. Actions requiring 2FA remain disabled until the host provides
                            requestVerification. The timeline and actions also check portal readiness
                            and page access.
                        </Alert>
                    </Stack>
                ),
            },
            {
                label: "Execution lifecycle",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Keep domain operations and workflow transitions coordinated</Typography>
                        <GuideFlow steps={[
                            { title: "Load permitted actions", description: "Backend determines actions for the instance and page" },
                            { title: "Confirm action", description: "Collect comment and verification when required" },
                            { title: "Execute authorized operation", description: "Host onExecute calls the appropriate backend operation" },
                            { title: "Refresh domain record and workflow instance", description: "Update the status and refresh key in the parent" },
                            { title: "Reload available actions and history", description: "WorkflowActions and WorkflowTimeline consume the refresh key" },
                        ]} />
                        <GuideCode label="Executor for a workflow-only transition" code={workflowOnly} />
                        <Alert severity="warning">
                            Do not use a generic transition to bypass domain validation, approval rules,
                            permissions or 2FA. Backend authorization remains mandatory. If the
                            transition succeeds but reloading the page fails, surface the refresh
                            failure rather than repeating the transition.
                        </Alert>
                    </Stack>
                ),
            },
        ]} />
    );
}
