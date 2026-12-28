import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";

export default function GuideCode({ code, label }: { code: string; label?: string }) {
    const [feedback, setFeedback] = useState("");
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setFeedback("Copied");
        } catch {
            setFeedback("Select the code to copy manually.");
        }
    };
    return (
        <Box sx={{ border: 1, borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
            <Stack direction="row"  spacing={1}
                sx={{ px: 1.5, py: 0.5, borderBottom: 1, borderColor: "divider",
                    alignItems:"center", justifyContent:"space-between" }}>
                <Typography variant="caption" color="text.secondary" aria-live="polite" sx={{ overflowWrap: "anywhere" }}>
                    {label || "Example"}{feedback && ` · ${feedback}`}
                </Typography>
                <Button size="small" onClick={() => void copy()} startIcon={<ContentCopyRounded fontSize="inherit" />}>
                    Copy
                </Button>
            </Stack>
            <Box component="pre" sx={{
                m: 0, p: 2, bgcolor: "action.hover", overflowX: "auto",
                fontSize: "0.8rem", lineHeight: 1.65, fontFamily: "monospace", userSelect: "text",
            }}>
                <code>{code}</code>
            </Box>
        </Box>
    );
}
