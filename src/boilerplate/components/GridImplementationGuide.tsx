import { useRef, useState } from "react";
import { Alert, Chip, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import ChangeList, { type ChangeListHandle } from "@damap/components/grid/ChangeList.tsx";
import type { Column, Row } from "@damap/types/gridTypeDeclaration";
import GuideCode from "./GuideCode";
import GuideFlow from "./GuideFlow";

const columns: Column[] = [
    { id: "id", label: "Task ID", type: "number" },
    { id: "title", label: "Title", type: "string" },
    { id: "status", label: "Status", type: "string" },
];
const rows: Row[] = [
    { rowId: 1, id: 1, title: "Task A", status: "Assigned" },
    { rowId: 2, id: 2, title: "Task B", status: "In Progress" },
    { rowId: 3, id: 3, title: "Task C", status: "Returned" },
];

const basic = `import ChangeList from "@damap/components/grid/ChangeList.tsx";
import type { Column, Row } from "@damap/types/gridTypeDeclaration";

const columns: Column[] = [
    { id: "id", label: "Task ID", type: "number" },
    { id: "title", label: "Title", type: "string" },
    { id: "status", label: "Status", type: "string" },
];
const rows: Row[] = [
    { rowId: 1, id: 1, title: "Task A", status: "Assigned" },
    { rowId: 2, id: 2, title: "Task B", status: "In Progress" },
];

export default function Dashboard() {
    return (
        <ChangeList columns={columns} data={rows}
            pkColName="id" isEditable={false}
            isSelectable={true} tableHeight={400} />
    );
}`;

const editable = `// api: configured MapApi instance
// saveURL: application-specific authorized save endpoint
<ChangeList columns={columns} data={rows}
    pkColName="id" api={api} saveURL={saveURL}
    isEditable={true} tableHeight={400} />

// Existing save request body:
// { pk: { colName: "id", colValue: row.id }, rowData: row }`;

const actions = `// Inside your page component:
const gridRef = useRef<ChangeListHandle>(null);
const openSelected = () => {
    const row = gridRef.current?.getSelectedRowData();
    if (row) openTask(row);
};

<ChangeList ref={gridRef} columns={columns} data={rows}
    pkColName="id" isEditable={false}
    buttons={[{ label: "Refresh", onClick: reloadTasks }]}
    actions={[{
        name: "Open Task", action: openSelected,
        requiresSelection: true,
    }]}
    onRowDoubleClick={openTask}
    renderRowActions={row => (
        <Tooltip title="Open Task">
            <IconButton size="small" onClick={event => {
                event.stopPropagation();
                openTask(row);
            }} onDoubleClick={event => event.stopPropagation()}>
                <FolderOpenIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    )}
    renderCell={(row, column) => column.id === "status"
        ? <Chip size="small" label={String(row.status)} />
        : String(row[column.id] ?? "")}
/>`;

export default function GridImplementationGuide() {
    const gridRef = useRef<ChangeListHandle>(null);
    const [opened, setOpened] = useState<Row | null>(null);
    const openTask = (row: Row) => setOpened(row);

    return (
        <Stack spacing={2.5}>
            <Typography variant="h6">Implementing DAMap grids</Typography>
            <Typography variant="body2" color="text.secondary">
                ChangeList is a reusable MUI data grid for dashboards, task inboxes
                and database record management. It supports search, sorting,
                single-row selection and configurable actions without requiring MapView.
            </Typography>
            <GuideFlow steps={[
                { title: "Application portal page", description: "Owns domain data and task operations" },
                { title: "Column and Row definitions", description: "Describe fields, records and primary keys" },
                { title: "ChangeList", description: "Displays records and coordinates grid interaction" },
            ]} branches={[
                { title: "ChangeListToolbar", description: "Search, buttons and selection-based actions" },
                { title: "Custom rendering", description: "Status chips and row-level controls" },
                { title: "Optional MapApi", description: "Persists inline edits in editable mode" },
            ]} />
            <Alert severity="info">
                Requires the updated ChangeList supporting isEditable, isSelectable,
                renderCell, renderRowActions and onRowDoubleClick. Read-only grids do not need MapApi or DAMapQL.
            </Alert>
            <Typography variant="h6">1. Define columns and rows</Typography>
            <Typography variant="body2" color="text.secondary">
                Column IDs must match row properties. Column types are string, number or date.
                Each Row includes a numeric rowId. Set pkColName to a stable, unique field present in every record.
            </Typography>
            <GuideCode label="Dashboard.tsx — read-only grid" code={basic} />
            <Typography variant="h6">2. Interactive grid example</Typography>
            <Typography variant="body2" color="text.secondary">
                Search or sort the sample tasks, select a row and choose Open Task,
                or use the folder icon or double-click a row.
            </Typography>
            <ChangeList ref={gridRef} columns={columns} data={rows} pkColName="id"
                isEditable={false} isSelectable={true} tableHeight={260}
                actions={[{ name: "Open Task", requiresSelection: true, action: () => {
                    const row = gridRef.current?.getSelectedRowData();
                    if (row) openTask(row);
                } }]}
                onRowDoubleClick={openTask}
                renderRowActions={row => (
                    <Tooltip title="Open Task">
                        <IconButton size="small" aria-label="Open task" onClick={event => {
                            event.stopPropagation();
                            openTask(row);
                        }} onDoubleClick={event => event.stopPropagation()}>
                            <FolderOpenIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                )}
                renderCell={(row, column) => column.id === "status" ? (
                    <Chip size="small" label={String(row.status)} color={
                        row.status === "In Progress" ? "info" : row.status === "Returned" ? "warning" : "default"
                    } />
                ) : String(row[column.id] ?? "")} />
            {opened && <Alert severity="success" onClose={() => setOpened(null)}>
                Demo action: opened task {String(opened.id)} — {String(opened.title)}.
            </Alert>}
            <Typography variant="h6">3. Editable grids</Typography>
            <Typography variant="body2" color="text.secondary">
                Provide a configured MapApi and saveURL to enable inline editing.
                The backend must validate permissions, primary keys and submitted field values.
            </Typography>
            <GuideCode label="Editable record management" code={editable} />
            <Typography variant="h6">4. Toolbar actions and custom rendering</Typography>
            <Typography variant="body2" color="text.secondary">
                Use ChangeListHandle to retrieve the selected row. Keep navigation,
                data loading and domain operations in the host page. The following excerpt
                assumes openTask and reloadTasks are supplied by that page, along with the relevant imports.
            </Typography>
            <GuideCode label="Selection, actions and status chips" code={actions} />
            <Alert severity="warning">
                Read-only mode disables inline editing, not backend authorization. Keep rowId and the primary key stable across refreshes; clear or revalidate the selection before operating on reloaded data.
                Only load records the current user is authorized to access. Custom actions
                and optional delete callbacks must enforce permissions independently.
            </Alert>
        </Stack>
    );
}
