import { useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import SettingsRounded from "@mui/icons-material/SettingsRounded";
import PaletteRounded from "@mui/icons-material/PaletteRounded";
import LayersOutlined from "@mui/icons-material/LayersOutlined";
import AccountTreeOutlined from "@mui/icons-material/AccountTreeOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import DnsOutlined from "@mui/icons-material/DnsOutlined";
import GuideCard from "./GuideCard";
import PortalGuideDialog from "../dialogs/PortalGuideDialog";

const steps = [
    {
        title: "Configure your application", path: "src/app/AppBootstrap.ts",
        description: "Copy .env.example to .env.development.local and set the application name, branding, map extent and authentication settings. AppBootstrap resolves these options before React mounts.",
        Icon: SettingsRounded,
    },
    {
        title: "Customize the theme", path: "src/theme/AppTheme.ts",
        description: "Configure the light and dark palettes, typography and component styling to match your application.",
        Icon: PaletteRounded,
    },
    {
        title: "Create an application portal", path: "src/portals/",
        description: "Create application pages, define PortalConfig, then extend PortalVM to control the portal's behavior.",
        Icon: LayersOutlined, guide: true,
    },
    {
        title: "Register your portal", path: "src/app/AppBootstrap.ts",
        description: "Import your PortalVM and register its instance with AppVM. DAMap integrates registered portal routes into the application.",
        example: "appVM.registerPortalVM(new MyPortalVM());",
        Icon: AccountTreeOutlined,
    },
    {
        title: "Replace this homepage", path: "src/portals/HomePage.tsx",
        description: "Replace this temporary guide with your application landing page, dashboard or workspace. Remove src/boilerplate/ when no longer needed.",
        Icon: HomeOutlined,
    },
    {
        title: "Connect backend services", path: ".env.development.local",
        description: "Configure DAMapQL endpoints and switch VITE_AUTH_MODE to server when backend authentication is needed. Local sign-in is development-only.",
        Icon: DnsOutlined,
    },
];

export default function GettingStarted() {
    const [portalGuideOpen, setPortalGuideOpen] = useState(false);

    return (
        <Stack component="section" spacing={2}>
            <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                Getting started
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
                {steps.map(({ title, path, description, example, Icon, guide }, index) => (
                    <GuideCard key={title} title={`${index + 1}. ${title}`}
                        path={path} description={description} example={example}
                        icon={<Icon fontSize="small" />}
                        action={guide ? { label: "View portal creation guide", onClick: () => setPortalGuideOpen(true) } : undefined}
                    />
                ))}
            </Box>
            <PortalGuideDialog open={portalGuideOpen} onClose={() => setPortalGuideOpen(false)} />
        </Stack>
    );
}
