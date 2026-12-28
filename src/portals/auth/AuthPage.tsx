import { Box } from "@mui/material";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import LoginForm from "@damap/app/auth/LoginForm";
import SetPasswordForm from "@damap/app/auth/SetPasswordForm";
import { useLayoutVM } from "@damap/app/layout/useLayoutVM";
import { isLocalAuthMode } from "@damap/config";
import { AuthServices, useAppVM } from "@/libs/damap";

export type AuthPageMode = "login" | "reset" | "activate";

interface AuthPageProps {
    mode?: AuthPageMode;
}

type LoginLocationState = {
    from?: {
        pathname?: string;
        search?: string;
        hash?: string;
    };
};

const PAGE_TITLES: Record<AuthPageMode, string> = {
    login: "Sign In",
    reset: "Reset Password",
    activate: "Activate Account",
};

function getRequestedPath(state: LoginLocationState | null): string | undefined {
    const from = state?.from;
    if (!from?.pathname) return undefined;

    const path = `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
        return undefined;
    }

    const pathname = path.split(/[?#]/)[0];
    if (["/login", "/reset-password", "/activateaccount"].includes(pathname)) {
        return undefined;
    }
    return path;
}

export default function AuthPage({ mode = "login" }: AuthPageProps) {
    useLayoutVM({ title: PAGE_TITLES[mode], footerMode: "sticky" });

    const appVM = useAppVM();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const localMode = isLocalAuthMode();

    // The empty local boilerplate should return to its instructional homepage,
    // rather than opening a portal selector with no registered portals.
    const postLoginPath =
        localMode && appVM.getPortalVMs().length === 0
            ? "/"
            : getRequestedPath(location.state as LoginLocationState | null) ?? "/portals";

    if (localMode && mode !== "login") {
        return <Navigate to="/login" replace />;
    }

    if (mode === "login" && AuthServices.hasUsableSessionSync()) {
        return <Navigate to={postLoginPath} replace />;
    }

    return (
        <Box
            sx={{
                flex: 1,
                width: "100%",
                minHeight: "100%",
                display: "grid",
                placeItems: "center",
                p: 2,
                boxSizing: "border-box",
            }}
        >
            {mode === "login" ? (
                <LoginForm defaultPostLoginPath={postLoginPath} />
            ) : (
                <SetPasswordForm mode={mode} token={searchParams.get("token")} />
            )}
        </Box>
    );
}
