import { Alert, Stack, Typography } from "@mui/material";
import GuideDialog, { type GuideDialogProps } from "../components/GuideDialog";
import GuideCode from "../components/GuideCode";
import GuideFlow from "../components/GuideFlow";

const appSubscription = `import { useSyncExternalStore } from "react";
import { useAppVM } from "@/libs/damap";

// Inside AppRoutes or another React component:
const appVM = useAppVM();

useSyncExternalStore(
    appVM.subscribePortals,
    appVM.getPortalSnapshot,
    appVM.getPortalSnapshot
);

const portals = appVM.getPortalVMs();`;

const portalSubscription = `// Inside a React component with a registered portalVM:
const snapshot = useSyncExternalStore(
    portalVM.subscribe,
    portalVM.getSnapshot,
    portalVM.getSnapshot
);

// Use snapshot as a dependency if data needs to be reloaded:
useEffect(() => {
    // Start an async request; cancel/ignore it on cleanup.
}, [portalVM, snapshot]);`;

const externalStore = `// Example contract for an application-specific view model.
class SelectionStore {
    private listeners = new Set<() => void>();
    private version = 0;
    private selectedId: number | null = null;

    subscribe = (listener: () => void) => {
        this.listeners.add(listener);
        return () => { this.listeners.delete(listener); };
    };

    getSnapshot = () => this.version;

    getSelectedId() {
        return this.selectedId;
    }

    select(id: number | null) {
        if (id === this.selectedId) return;
        this.selectedId = id;
        this.version++;
        this.listeners.forEach(listener => listener());
    }
}

// Create one stable store/VM outside the consuming render.
// In a React component with that store:
useSyncExternalStore(store.subscribe, store.getSnapshot);
const selectedId = store.getSelectedId();`;

const mapEvents = `import { useEffect } from "react";
import { useMapVM } from "@damap/hooks/MapVMContext";

// Inside a child of MapView:
const mapVM = useMapVM();

useEffect(() => {
    const handler = () => {
        // Read initialized map state or update local UI.
    };

    mapVM.on("mapReady", handler);

    if (mapVM.isInit && mapVM.getMap()?.getTarget()) {
        handler();
    }

    return () => {
        mapVM.off("mapReady", handler);
    };
}, [mapVM]);`;

export default function SyncExternalStoreGuideDialog(props: GuideDialogProps) {
    return (
        <GuideDialog {...props} title="Reactive State Management Guide" tabs={[
            {
                label: "Concept",
                content: (
                    <Stack spacing={2.5}>
                        <Typography color="text.secondary">
                            DAMap uses class-based view models to own application and portal state.
                            Mutating a view model does not automatically notify React. An external
                            store subscription connects that state to React's rendering lifecycle.
                        </Typography>
                        <GuideFlow steps={[
                            { title: "AppVM or PortalVM", description: "Owns and updates shared state" },
                            { title: "Notify subscribers", description: "The snapshot changes when relevant state changes" },
                            { title: "useSyncExternalStore", description: "Subscribes and reads the latest snapshot" },
                            { title: "React component", description: "Re-renders with the view model's current state" },
                        ]} />
                        <Typography variant="body2" color="text.secondary">
                            Use a stable snapshot (for example a version number); do not return a new
                            object on every getSnapshot call. The subscription returns an unsubscribe
                            function. Use bound methods or arrow functions to preserve the VM instance.
                        </Typography>
                    </Stack>
                ),
            },
            {
                label: "AppVM and PortalVM",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Subscribe to application portal changes</Typography>
                        <GuideCode label="Existing AppVM subscription pattern" code={appSubscription} />
                        <Typography variant="body2" color="text.secondary">
                            The returned version need not be assigned if you only need a re-render.
                            The third argument is the server snapshot; it is optional in a client-only
                            React application. DAMap uses the same snapshot function for that argument.
                        </Typography>
                        <Typography variant="h6">Subscribe to portal and workflow state</Typography>
                        <GuideCode code={portalSubscription} />
                        <Typography variant="body2" color="text.secondary">
                            WorkflowStatusChip reads labels and colors after subscribing.
                            WorkflowActions and WorkflowTimeline also use the snapshot to reload
                            runtime data when relevant portal state changes.
                        </Typography>
                    </Stack>
                ),
            },
            {
                label: "External store contract",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Implement a small external store when needed</Typography>
                        <GuideCode label="Illustrative application-specific store" code={externalStore} />
                        <Alert severity="info">
                            Prefer the inherited AppVM/PortalVM methods when extending existing DAMap
                            state. Do not create a new subscription mechanism for every page or mirror
                            external state into useState via an effect.
                        </Alert>
                    </Stack>
                ),
            },
            {
                label: "MapVM and local state",
                content: (
                    <Stack spacing={2}>
                        <Typography variant="h6">Choose the right mechanism</Typography>
                        <Typography variant="body2"><strong>useState:</strong> inputs, dialogs and temporary component state.</Typography>
                        <Typography variant="body2"><strong>Context:</strong> access a shared instance, such as MapVMProvider and useMapVM.</Typography>
                        <Typography variant="body2"><strong>useSyncExternalStore:</strong> render shared external state with subscribe/getSnapshot.</Typography>
                        <Typography variant="body2"><strong>useEffect + on/off:</strong> listen to map lifecycle and interaction events.</Typography>
                        <GuideCode label="MapVM event subscription" code={mapEvents} />
                        <Typography variant="body2" color="text.secondary">
                            MapVM exposes its own event emitter, including mapInit and mapReady.
                            Do not assume MapVM implements the same external-store contract as PortalVM.
                            Clean up event subscriptions when components unmount.
                        </Typography>
                    </Stack>
                ),
            },
        ]} />
    );
}
