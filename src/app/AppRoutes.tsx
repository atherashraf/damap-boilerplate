import {
    AppLayout,
    AuthenticatedRoutes,
    NoFoundPage,
    PortalRoute,
    PortalsPage,
    RouteFallback,
    UnauthorizedPage,
    useAppVM,
    useAuth,
} from "@/libs/damap";
import { Route, Routes, useNavigate } from "react-router-dom";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import AuthPage from "@/portals/auth/AuthPage";
import HomePage from "@/portals/HomePage";
import { isLocalAuthMode } from "@damap/config";
import BoilerplateContainer from "@/boilerplate/BoilerplateContainer.tsx";

interface AppRoutesProps {
    toggleMode: () => void;
}

export default function AppRoutes({ toggleMode }: AppRoutesProps) {
    const appVM = useAppVM();
    const navigate = useNavigate();
    const { userKey, isLoggedIn, roles, isSuperuser, isAdmin } = useAuth();
    const rolesKey = JSON.stringify(roles);

    useEffect(() => {
        if (!isLoggedIn || userKey === null) {
            if (appVM.hasPortalSession) appVM.resetPortalVMs();
            return;
        }

        void appVM.initializePortalVMs({
            userKey,
            roles: JSON.parse(rolesKey) as string[],
            isSuperuser,
            isAdmin,
        }).catch((error: unknown) => {
            console.error("[AppVM] Portal initialization failed:", error);
        });
    }, [appVM, userKey, isLoggedIn, rolesKey, isSuperuser, isAdmin]);

    useSyncExternalStore(
        appVM.subscribePortals,
        appVM.getPortalSnapshot,
        appVM.getPortalSnapshot
    );

    const portals = appVM.getPortalVMs();

    const handleLogout = () => {
        // AppLayout's auth flow signs out; discard the prior portal session.
        if (appVM.hasPortalSession) appVM.resetPortalVMs();
        navigate("/login", { replace: true });
    };

    return (
        <Routes>
            <Route element={
                <AppLayout
                    toggleMode={toggleMode}
                    onLogin={() => navigate("/login")}
                    onLogout={handleLogout}
                />
            }>
                {/* Public application home and login, not portal routes. */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route
                    path="/developer-guide"
                    element={<BoilerplateContainer />}
                />
                {!isLocalAuthMode() && (
                    <>
                        <Route path="/reset-password" element={<AuthPage mode="reset" />} />
                        <Route path="/activateaccount" element={<AuthPage mode="activate" />} />
                    </>
                )}

                <Route element={<AuthenticatedRoutes />}>
                    <Route path="/portals" element={
                        <Suspense fallback={<RouteFallback />}>
                            <PortalsPage />
                        </Suspense>
                    } />

                    {portals.flatMap(portal => [
                        <Route
                            key={`${portal.portalKey}-root`}
                            path={portal.portalPath}
                            element={<PortalRoute portal={portal} />}
                        />,
                        ...portal.getRoutes().map(page => (
                            <Route
                                key={`${portal.portalKey}-${page.key}`}
                                path={page.path}
                                element={<PortalRoute portal={portal} pageKey={page.key} />}
                            />
                        )),
                    ])}

                    <Route path="/unauthorized" element={<UnauthorizedPage />} />
                </Route>
                <Route path="*" element={<NoFoundPage />} />
            </Route>
        </Routes>
    );
}
