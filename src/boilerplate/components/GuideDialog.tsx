import { useId, useState, type ReactNode } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Tab, Tabs } from "@mui/material";

export interface GuideDialogProps {
    open: boolean;
    onClose: () => void;
}

interface Props extends GuideDialogProps {
    title: string;
    children?: ReactNode;
    tabs?: readonly { label: string; content: ReactNode }[];
}

export default function GuideDialog({ open, onClose, title, tabs, children }: Props) {
    const id = useId();
    const [selected, setSelected] = useState(0);

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" scroll="paper"
            aria-labelledby={`${id}-title`}>
            <DialogTitle id={`${id}-title`}>{title}</DialogTitle>
            {tabs && (
                <Tabs value={selected} onChange={(_, value: number) => setSelected(value)}
                    variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile
                    aria-label={title} sx={{ px: { xs: 1, sm: 2 }, borderBottom: 1, borderColor: "divider" }}>
                    {tabs.map(({ label }, index) => (
                        <Tab key={label} label={label} id={`${id}-tab-${index}`}
                            aria-controls={`${id}-panel-${index}`} />
                    ))}
                </Tabs>
            )}
            <DialogContent dividers>
                {tabs ? tabs.map(({ label, content }, index) => (
                    <Box key={label} role="tabpanel" hidden={selected !== index}
                        id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`}>
                        {selected === index && content}
                    </Box>
                )) : children}
            </DialogContent>
            <DialogActions>
                <Button variant="contained" onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
}
