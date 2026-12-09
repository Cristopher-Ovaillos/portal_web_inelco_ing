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
    typography: { fontFamily: 'Arial, Helvetica, sans-serif' },
    shape: { borderRadius: 5 },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 4, minHeight: 36 } },
        },
        MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiCard: { styleOverrides: { root: { border: '1px solid #DDE2DF', boxShadow: '0 2px 8px #25313A0A' } } },
        MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: '#AAB4B8' } } },
        MuiTableCell: { styleOverrides: { root: { fontVariantNumeric: 'tabular-nums', borderColor: '#E2E6E4', paddingTop: 12, paddingBottom: 12 } } },
    },

});



