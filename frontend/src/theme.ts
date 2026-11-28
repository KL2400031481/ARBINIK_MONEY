import { createTheme, responsiveFontSizes } from '@mui/material/styles';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from './config/designTokens';

let theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: ARBINIK_COLORS.vividGreen,
      light: ARBINIK_COLORS.greenLight,
      dark: ARBINIK_COLORS.greenDark,
      contrastText: ARBINIK_COLORS.obsidianBlack,
    },
    secondary: {
      main: ARBINIK_COLORS.navyPurple,
      light: ARBINIK_COLORS.midnightPurple,
      dark: ARBINIK_COLORS.deepNavyPurple,
      contrastText: ARBINIK_COLORS.cloudWhite,
    },
    success: {
      main: ARBINIK_COLORS.vividGreen,
      light: '#34D399',
      dark: '#059669',
      contrastText: ARBINIK_COLORS.obsidianBlack,
    },
    error: {
      main: ARBINIK_COLORS.crimsonRed,
      light: '#F87171',
      dark: '#B91C1C',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: ARBINIK_COLORS.vividGreen,
      light: '#6EE7B7',
      dark: '#047857',
      contrastText: ARBINIK_COLORS.obsidianBlack,
    },
    info: {
      main: ARBINIK_COLORS.electricBlue,
      light: '#7DD3FC',
      dark: '#0284C7',
      contrastText: '#FFFFFF',
    },
    background: {
      default: ARBINIK_COLORS.obsidianBlack,
      paper: ARBINIK_COLORS.navyPurple,
    },
    text: {
      primary: ARBINIK_COLORS.cloudWhite,
      secondary: ARBINIK_COLORS.silver,
    },
    divider: ARBINIK_COLORS.goldBorder,
  },
  typography: {
    fontFamily: '"Outfit", "Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 800,
      letterSpacing: '-0.03em',
      color: ARBINIK_COLORS.cloudWhite,
    },
    h2: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 800,
      letterSpacing: '-0.025em',
      color: ARBINIK_COLORS.cloudWhite,
    },
    h3: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: ARBINIK_COLORS.cloudWhite,
    },
    h4: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: ARBINIK_COLORS.cloudWhite,
    },
    h5: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: ARBINIK_COLORS.cloudWhite,
    },
    h6: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 700,
      color: ARBINIK_COLORS.cloudWhite,
    },
    subtitle1: {
      fontWeight: 600,
      color: ARBINIK_COLORS.cloudWhite,
    },
    subtitle2: {
      fontWeight: 600,
      fontSize: '0.875rem',
      color: ARBINIK_COLORS.silver,
    },
    body1: {
      fontSize: '0.9375rem',
      lineHeight: 1.6,
      color: ARBINIK_COLORS.cloudWhite,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: ARBINIK_COLORS.silver,
    },
    button: {
      textTransform: 'none',
      fontWeight: 700,
      letterSpacing: '0.01em',
      borderRadius: 10,
    },
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: ARBINIK_COLORS.obsidianBlack,
          color: ARBINIK_COLORS.cloudWhite,
          scrollbarColor: '#261C54 #0A0718',
          '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            width: 8,
            height: 8,
          },
          '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            borderRadius: 8,
            backgroundColor: '#2E2266',
            border: `2px solid ${ARBINIK_COLORS.obsidianBlack}`,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 22px',
          boxShadow: 'none',
          fontWeight: 700,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
          },
        },
        containedPrimary: {
          background: ARBINIK_GRADIENTS.greenMetallic,
          color: ARBINIK_COLORS.obsidianBlack,
          boxShadow: ARBINIK_SHADOWS.goldGlow,
          '&:hover': {
            background: 'linear-gradient(135deg, #34D399 0%, #00F298 50%, #059669 100%)',
            boxShadow: ARBINIK_SHADOWS.goldGlowStrong,
          },
        },
        containedSecondary: {
          backgroundColor: ARBINIK_COLORS.navyPurple,
          color: ARBINIK_COLORS.cloudWhite,
          border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
          '&:hover': {
            backgroundColor: ARBINIK_COLORS.midnightPurple,
            borderColor: ARBINIK_COLORS.vividGreen,
          },
        },
        outlinedPrimary: {
          borderColor: ARBINIK_COLORS.goldBorder,
          color: ARBINIK_COLORS.vividGreen,
          '&:hover': {
            borderColor: ARBINIK_COLORS.vividGreen,
            backgroundColor: 'rgba(0, 242, 152, 0.08)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundColor: ARBINIK_COLORS.navyPurple,
          backgroundImage: ARBINIK_GRADIENTS.cardSurface,
          border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
          boxShadow: ARBINIK_SHADOWS.card,
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: ARBINIK_COLORS.navyPurple,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: ARBINIK_COLORS.navyPurple,
          backgroundImage: ARBINIK_GRADIENTS.cardSurface,
          border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9)',
          borderRadius: 20,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: ARBINIK_COLORS.obsidianBlack,
            '& fieldset': {
              borderColor: 'rgba(0, 242, 152, 0.22)',
            },
            '&:hover fieldset': {
              borderColor: ARBINIK_COLORS.vividGreen,
            },
            '&.Mui-focused fieldset': {
              borderColor: ARBINIK_COLORS.vividGreen,
              boxShadow: '0 0 0 3px rgba(0, 242, 152, 0.18)',
            },
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          backgroundColor: ARBINIK_COLORS.deepNavyPurple,
          color: ARBINIK_COLORS.silver,
          borderBottom: `1px solid ${ARBINIK_COLORS.goldBorder}`,
          letterSpacing: '0.04em',
        },
        root: {
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          color: ARBINIK_COLORS.cloudWhite,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
  },
});

theme = responsiveFontSizes(theme);

export default theme;
