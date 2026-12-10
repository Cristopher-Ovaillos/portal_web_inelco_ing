import { createTheme } from "@mui/material";

// arguments: https://mui.com/material-ui/customization/theming/#createtheme-options-args-theme
export const theme = createTheme({
    //properties de mui
    palette: {
        primary: { main: '#B52B27', dark: '#8E201D', contrastText: '#FFFFFF' },
        error: { main: '#8E1414' },
        success: { main: '#1E6B3A' },
        warning: { main: '#7A4F00' },
        info: { main: '#1F3A5F' },
        text: { primary: '#242A31', secondary: '#5B656D' },
        background: { default: '#F4F5F4', paper: '#FFFFFF' },
    },
    typography: {
        fontFamily: "'Barlow', 'Segoe UI', sans-serif",
        fontSize: 15,
        button: { fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif", fontSize: '1.0625rem', fontWeight: 600, letterSpacing: '0.02em' },
    },
    shape: { borderRadius: 5 },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 4, minHeight: 36 } },
        },
        MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiCard: { styleOverrides: { root: { border: '1px solid #DDE2DF', boxShadow: '0 2px 8px #25313A0A' } } },
        MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: '#AAB4B8' } } },
        MuiTableCell: { styleOverrides: { root: { fontVariantNumeric: 'tabular-nums', borderColor: '#E2E6E4', paddingTop: 14, paddingBottom: 14 }, head: { fontWeight: 600, color: '#5B656D' } } },
        MuiTab: { styleOverrides: { root: { textTransform: 'none', fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif", fontSize: '1.15rem', fontWeight: 600, letterSpacing: '0.02em' } } },
    },

});



