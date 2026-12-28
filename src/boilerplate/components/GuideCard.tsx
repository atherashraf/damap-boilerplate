import type { ReactNode } from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";

interface GuideCardProps {
    title: string;
    icon: ReactNode;
    description: string;
    path?: string;
    example?: string;
    topics?: readonly string[];
    action?: { label: string; onClick: () => void };
}

export default function GuideCard({
    title, icon, description, path, example, topics, action,
}: GuideCardProps) {
    return (
        <Paper
            component="section"
            variant="outlined"
            sx={{ p: { xs: 2.25, sm: 2.75 }, borderRadius: 2.5, display: "flex" }}
        >
            <Stack direction="row" spacing={1.75} sx={{alignItems: "flex-start", width: "100%" }}>
                <Box
                    sx={{
                        flexShrink: 0, width: 42, height: 42,
                        display: "grid", placeItems: "center",
                        border: 1, borderColor: "divider", borderRadius: 2,
                        color: "primary.main",
                    }}
                >
                    {icon}
                </Box>
                <Stack spacing={1} sx={{ minWidth: 0, flex: 1, alignSelf: "stretch" }}>
                    <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {title}
                    </Typography>
                    {path && (
                        <Typography component="code" variant="caption" color="primary.main"
                            sx={{ overflowWrap: "anywhere", fontFamily: "monospace" }}>
                            {path}
                        </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">{description}</Typography>
                    {topics && (
                        <Box component="ul" sx={{ my: 0, pl: 2.5, color: "text.secondary" }}>
                            {topics.map(topic => (
                                <Typography component="li" variant="body2" key={topic} sx={{ py: 0.3 }}>
                                    {topic}
                                </Typography>
                            ))}
                        </Box>
                    )}
                    {example && (
                        <Box component="code" sx={{
                            display: "block", p: 1.25, bgcolor: "action.hover",
                            borderRadius: 1, overflowWrap: "anywhere",
                            fontSize: "0.78rem", fontFamily: "monospace",
                        }}>
                            {example}
                        </Box>
                    )}
                    {action && (
                        <Box sx={{ flex: 1, display: "flex", alignItems: "flex-end", pt: 0.5 }}>
                            <Button size="small" variant="outlined" endIcon={<ArrowForwardRounded />}
                                onClick={action.onClick}>
                                {action.label}
                            </Button>
                        </Box>
                    )}
                </Stack>
            </Stack>
        </Paper>
    );
}
