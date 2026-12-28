// src/boilerplate/dialogs/PortalGuideDialog.tsx
// Developer documentation only. This dialog does not register an application portal.

import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Divider,
    Stack,
    Typography,
} from "@mui/material";
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";

import GuideDialog, { type GuideDialogProps } from "../components/GuideDialog";
import GuideCode from "../components/GuideCode";
import portalArchitecture from "../assets/PortalArchitecture.webp";

const folderStructure = `src/portals/myPortal/
├── MyPortalConfig.tsx
├── MyPortalVM.ts
└── pages/
    └── Dashboard.tsx`;

const pageExample = `import { Typography } from "@mui/material";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";

export default function Dashboard() {
    useLayoutVM({
        title: "My Portal",
        footerMode: "sticky",
    });

    return (
        <Typography>My portal dashboard</Typography>
    );
}`;

const configExample = `import type { PortalConfig } from "@damap/app/portals/PortalConfig";
import Dashboard from "./pages/Dashboard";

export const myPortalConfig: PortalConfig = {
    portalKey: "my_portal",
    portalPath: "/my-portal",
    title: "My Portal",
    description: "My application workspace",
    preferredLandingPageKey: "dashboard",
    routes: [
        {
            key: "dashboard",
            path: "/my-portal/dashboard",
            label: "Dashboard",
            element: <Dashboard />,
            allowedRoles: ["viewer"],
        },
    ],
};`;

const vmExample = `import PortalVM from "@damap/app/portals/PortalVM";
import { myPortalConfig } from "./MyPortalConfig";

export default class MyPortalVM extends PortalVM {
    static readonly PORTAL_KEY = "my_portal";

    constructor() {
        super(myPortalConfig);
    }
}`;

const registrationExample = `// Add to the imports in AppBootstrap.ts:
import MyPortalVM from "@/portals/myPortal/MyPortalVM";

// After registerAppVM(appVM):
export const myPortalVM =
    appVM.registerPortalVM(new MyPortalVM());`;

const navigationExample = `import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAppVM } from "@/libs/damap";

export default function DashboardButton() {
    const appVM = useAppVM();
    const navigate = useNavigate();

    return (
        <Button
            onClick={() => {
                const portal = appVM.getPortalVM("my_portal");
                const path = portal?.getPagePath("dashboard");

                if (path) navigate(path);
            }}
        >
            Open dashboard
        </Button>
    );
}`;

export default function PortalGuideDialog({
    open,
    onClose,
}: GuideDialogProps) {
    return (
        <GuideDialog open={open} onClose={onClose} title="Create an application portal">
            <Stack spacing={3}>
                <Typography color="text.secondary">
                    Start with a static portal. It lets you build and test
                    pages, navigation and role-based UI access using local
                    authentication, without a DAMapQL backend.
                </Typography>

                <Accordion disableGutters variant="outlined" elevation={0}>
                    <AccordionSummary expandIcon={<ExpandMoreRounded />}>
                        <Typography sx={{ fontWeight: 600 }}>
                            Understand the DAMap architecture
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Stack spacing={1.5}>
                            <Typography variant="body2" color="text.secondary">
                                PortalConfig declares the pages, identity and
                                access settings. PortalVM provides behavior
                                and lifecycle. AppBootstrap registers the VM;
                                AppRoutes renders the registered routes.
                                Both static and workflow-based portals use
                                the same portal foundation.
                            </Typography>
                            <Box
                                component="img"
                                src={portalArchitecture}
                                alt="DAMap common portal architecture, showing static and workflow-based portal structure"
                                sx={{
                                    display: "block",
                                    width: "100%",
                                    height: "auto",
                                    borderRadius: 1,
                                }}
                            />
                        </Stack>
                    </AccordionDetails>
                </Accordion>

                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                >
                    <Alert severity="info" sx={{ flex: 1 }}>
                        <Typography variant="subtitle2">
                            Static portal
                        </Typography>
                        <Typography variant="body2">
                            Use PortalConfig and page-level allowedRoles.
                            Suitable for standalone map tools and dashboards.
                        </Typography>
                    </Alert>
                    <Alert severity="info" sx={{ flex: 1 }}>
                        <Typography variant="subtitle2">
                            Workflow-based portal
                        </Typography>
                        <Typography variant="body2">
                            Use WorkflowPortalConfig and a workflowKey.
                            Requires a compatible backend with an active
                            workflow and configured page permissions.
                        </Typography>
                    </Alert>
                </Stack>

                <Stack spacing={1.25}>
                    <Typography component="h3" variant="h6">
                        1. Create the portal folder
                    </Typography>
                    <GuideCode code={folderStructure} />
                </Stack>

                <Stack spacing={1.25}>
                    <Typography component="h3" variant="h6">
                        2. Create a React page
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        pages/Dashboard.tsx is a regular React component
                        rendered within DAMap's application layout.
                    </Typography>
                    <GuideCode code={pageExample} />
                </Stack>

                <Stack spacing={1.25}>
                    <Typography component="h3" variant="h6">
                        3. Define MyPortalConfig.tsx
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Declare the portal identity, preferred landing page,
                        page routes, navigation and static roles. Use a
                        unique portal key and page keys. Portal paths must
                        start with a slash, must not end with a slash, and
                        cannot be the application root. Portal roots cannot
                        use parameters, wildcards, queries or fragments.
                        Page paths must belong to the portal.
                    </Typography>
                    <GuideCode code={configExample} />
                    <Alert severity="info">
                        The development local superuser can open the sample
                        page. In server mode, assign the viewer role or the
                        appropriate application role. Hiding navigation does
                        not enforce authorization.
                    </Alert>
                </Stack>

                <Stack spacing={1.25}>
                    <Typography component="h3" variant="h6">
                        4. Extend PortalVM in MyPortalVM.ts
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Keep domain-specific state, services and behavior in
                        this subclass as needed. A minimal static portal only
                        needs to pass its configuration to PortalVM.
                    </Typography>
                    <GuideCode code={vmExample} />
                </Stack>

                <Stack spacing={1.25}>
                    <Typography component="h3" variant="h6">
                        5. Register the portal in src/app/AppBootstrap.ts
                    </Typography>
                    <GuideCode code={registrationExample} />
                    <Typography variant="body2" color="text.secondary">
                        Register it once after AppVM is initialized. Existing
                        dynamic AppRoutes renders its registered pages; do not
                        add duplicate hard-coded routes.
                    </Typography>
                </Stack>

                <Stack spacing={1.25}>
                    <Typography component="h3" variant="h6">
                        6. Open and navigate between pages
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Sign in locally and click Continue to application
                        on the homepage, or open /my-portal after sign-in.
                        PortalVM resolves the preferred accessible landing
                        page. Add further pages to MyPortalConfig.tsx, and
                        navigate using page keys rather than hard-coded URLs.
                    </Typography>
                    <GuideCode code={navigationExample} />
                    <Typography variant="body2" color="text.secondary">
                        When your portal is ready, replace this developer
                        homepage and use your application's normal portal
                        landing resolution after login.
                    </Typography>
                </Stack>

                <Divider />

                <Typography variant="body2" color="text.secondary">
                    Explore the Workflow Implementation and Reactive State
                    Management guides on the homepage. For advanced
                    access rules, refer to the DAMap Application Layout and
                    Portal Development Guide and the Application Bootstrap
                    Guide. Backend authorization must be enforced separately
                    from UI role checks.
                </Typography>
            </Stack>
        </GuideDialog>
    );
}
