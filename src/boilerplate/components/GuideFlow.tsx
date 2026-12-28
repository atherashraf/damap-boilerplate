import { Box, Paper, Stack, Typography } from "@mui/material";
import ArrowDownwardRounded from "@mui/icons-material/ArrowDownwardRounded";

interface FlowItem { title: string; description: string }

export default function GuideFlow({ steps, branches }: { steps: readonly FlowItem[]; branches?: readonly FlowItem[] }) {
    return (
        <Stack spacing={0.8} sx={{alignItems:"center"}}>
            {steps.map(({ title, description }, index) => (
                <Stack key={title} spacing={0.8}  sx={{ width: "100%", alignItems:"center" }}>
                    {index > 0 && <ArrowDownwardRounded color="action" fontSize="small" />}
                    <Paper variant="outlined" sx={{
                        px: 2, py: 1.5, width: "100%", maxWidth: 440,
                        textAlign: "center", borderRadius: 2, bgcolor: "action.hover",
                    }}>
                        <Typography variant="subtitle2" color="primary.main">{title}</Typography>
                        <Typography variant="body2" color="text.secondary">{description}</Typography>
                    </Paper>
                </Stack>
            ))}
            {branches && (
                <>
                    <ArrowDownwardRounded color="action" fontSize="small" />
                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: `repeat(${branches.length}, minmax(0, 1fr))` }, gap: 1, width: "100%" }}>
                        {branches.map(({ title, description }) => (
                            <Paper key={title} variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: "center" }}>
                                <Typography variant="subtitle2" color="primary.main">{title}</Typography>
                                <Typography variant="body2" color="text.secondary">{description}</Typography>
                            </Paper>
                        ))}
                    </Box>
                </>
            )}
        </Stack>
    );
}
