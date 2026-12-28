import { useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Divider, Paper, Stack, Typography } from "@mui/material";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import LoginRounded from "@mui/icons-material/LoginRounded";
import { useAppVM, useAuth } from "@/libs/damap";
import { isLocalAuthMode } from "@damap/config";

export default function BoilerplateHero() {
    const navigate = useNavigate();
    const appVM = useAppVM();
    const { isLoggedIn, user } = useAuth();
    const localMode = isLocalAuthMode();

    useSyncExternalStore(
        appVM.subscribePortals,
        appVM.getPortalSnapshot,
        appVM.getPortalSnapshot,
    );

    const hasPortals = appVM.getPortalVMs().length > 0;
    const initializing =
        isLoggedIn && hasPortals &&
        (!appVM.hasPortalSession || appVM.loadingPortalVMs);

    return (
        <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 3 }}>
            <Stack

                spacing={3}
                sx={{
                    direction: {xs: "column", sm: "row"},
                    alignItems: {xs: "flex-start", sm: "center"},
                    justifyContent: "space-between"
                }}
            >
                <Stack spacing={1.25} sx={{ flex: 1 }}>
                    <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
                        Welcome to DAMap
                    </Typography>
                    <Typography color="text.secondary" sx={{ maxWidth: 620 }}>
                        Your application boilerplate is ready. Follow the steps
                        below to configure, build and register your own application.
                    </Typography>
                    <Typography
                        variant="body2"
                        color={localMode ? "success.main" : "text.secondary"}
                    >
                        {isLoggedIn
                            ? `Signed in as ${user?.name || user?.username || "user"}`
                            : "Not signed in"}
                        {" · "}
                        {localMode ? "Local development mode" : "Server authentication"}
                    </Typography>
                </Stack>

                {!isLoggedIn ? (
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<LoginRounded />}
                        onClick={() => navigate("/login")}
                    >
                        Sign in
                    </Button>
                ) : hasPortals ? (
                    <Button
                        variant="contained"
                        size="large"
                        disabled={initializing}
                        endIcon={<ArrowForwardRounded />}
                        onClick={() => navigate(appVM.resolveLandingPath())}
                    >
                        {initializing ? "Loading portals…" : "Continue to application"}
                    </Button>
                ) : null}
            </Stack>
            {isLoggedIn && !hasPortals && (
                <>
                    <Divider sx={{ my: 2.5 }} />
                    <Typography variant="body2" color="text.secondary">
                        You are signed in. No application portal is currently
                        available. Create and register a portal to continue.
                    </Typography>
                </>
            )}
        </Paper>
    );
}
