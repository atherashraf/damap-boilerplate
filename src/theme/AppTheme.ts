import { createTheme } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material";


export const createAppTheme = (mode: PaletteMode) =>
    createTheme({
        palette: {
            mode,
            primary: {
                main: mode === "dark" ? "#5DD6C7" : "#087F79",
            },
            secondary: {
                main: mode === "dark" ? "rgba(129,129,75,0.68)" : "rgb(129,129,75)",
            },
            background: {
                default: mode === "dark" ? "#0B1220" : "#F4F7FA",
                paper: mode === "dark" ? "#151F30" : "#FFFFFF",
            },
            text: {
                primary: mode === "dark" ? "#F1F5F9" : "#172235",
                secondary: mode === "dark" ? "#94A3B8" : "#64748B",
            },
            divider: mode === "dark" ? "#29364A" : "#E2E8F0",
            success: {
                main: mode === "dark" ? "#34D399" : "#15803D",
            },
            warning: {
                main: mode === "dark" ? "#FBBF24" : "#D97706",
            },
            error: {
                main: mode === "dark" ? "#F87171" : "#DC2626",
            },
        },

        typography: {
            fontFamily: [
                "Inter",
                "Roboto",
                "Segoe UI",
                "Arial",
                "sans-serif",
            ].join(","),

            h3: {
                fontWeight: 800,
                letterSpacing: "-0.04em",
            },

            h4: {
                fontWeight: 750,
                letterSpacing: "-0.025em",
            },

            button: {
                fontWeight: 700,
                textTransform: "none",
            },
        },

        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    "*": {
                        scrollbarWidth: "thin",
                        scrollbarColor:
                            mode === "dark"
                                ? "#334155 #0F172A"
                                : "#CBD5E1 #F4F7FA",
                    },
                    "*::-webkit-scrollbar": {
                        width: 8,
                        height: 8,
                    },
                    "*::-webkit-scrollbar-track": {
                        backgroundColor:
                            mode === "dark" ? "#0F172A" : "#F4F7FA",
                        borderRadius: 4,
                    },
                    "*::-webkit-scrollbar-thumb": {
                        backgroundColor:
                            mode === "dark" ? "#334155" : "#CBD5E1",
                        borderRadius: 4,
                        border: `2px solid ${
                            mode === "dark" ? "#0F172A" : "#F4F7FA"
                        }`,
                    },
                    "*::-webkit-scrollbar-thumb:hover": {
                        backgroundColor:
                            mode === "dark" ? "#5DD6C7" : "#087F79",
                    },
                    "*::-webkit-scrollbar-corner": {
                        backgroundColor: "transparent",
                    },
                },
            },

            MuiButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 10,
                        textTransform: "none",
                    },
                },
            },

            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: "none",
                    },
                },
            },

            MuiTextField: {
                defaultProps: {
                    size: "medium",
                },
            },

            MuiTableRow: {
                styleOverrides: {
                    root: {
                        backgroundColor: mode === "dark" ? "#151F30" : "#FFFFFF",
                        "&:nth-of-type(even)": {
                            backgroundColor:
                                mode === "dark" ? "#1C293E" : "#F4F7FA",
                        },
                        "&:hover": {
                            backgroundColor:
                                mode === "dark"
                                    ? "rgba(93, 214, 199, 0.12) !important"
                                    : "rgba(8, 127, 121, 0.08) !important",
                        },
                    },
                },
            },

            MuiTableCell: {
                styleOverrides: {
                    root: {
                        color: mode === "dark" ? "#F1F5F9" : "#172235",
                        borderBottomColor:
                            mode === "dark" ? "#29364A" : "#E2E8F0",
                    },
                    head: {
                        fontWeight: 700,
                        backgroundColor:
                            mode === "dark" ? "#0F172A" : "#E2E8F0",
                    },
                },
            },
        },
    });