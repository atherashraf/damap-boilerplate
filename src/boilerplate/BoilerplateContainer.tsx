import { Box, Stack } from "@mui/material";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";

import BoilerplateHero from "./components/BoilerplateHero";
import GettingStarted from "./components/GettingStarted";
import ExtendingApplication from "./components/ExtendingApplication";

// The entire boilerplate module can be removed after replacing HomePage.
export default function BoilerplateContainer() {
    useLayoutVM({ title: "Getting Started", footerMode: "sticky" });

    return (
        <Box
            component="main"
            sx={{
                flex: 1,
                width: "100%",
                bgcolor: "background.default",
                color: "text.primary",
                boxSizing: "border-box",
                px: { xs: 2, sm: 3, md: 5 },
                py: { xs: 4, md: 6 },
            }}
        >
            <Stack spacing={4} sx={{ maxWidth: 1060, mx: "auto" }}>
                <BoilerplateHero />
                <GettingStarted />
                <ExtendingApplication />
            </Stack>
        </Box>
    );
}
