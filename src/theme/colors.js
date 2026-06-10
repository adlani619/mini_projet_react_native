export const COLORS = {
  primary: '#FF6B4A',      // Vibrant Coral
  primaryLight: '#FF8A6F', // Light Coral for gradients
  secondary: '#FFB800',    // Golden Yellow
  accent: '#10B981',       // Emerald Green (e.g. for healthy ingredients)

  // Backgrounds (white theme)
  background: '#FFFFFF',        // App full background
  surface: '#F7F7F8',          // Slightly off-white for cards/sections
  surfaceElevated: '#FFFFFF',  // Elevated surfaces (active/header)

  // Text (dark text for white background)
  textPrimary: '#111111',
  textSecondary: '#4B4B56',
  textMuted: '#6B6B75',

  // Borders
  border: 'rgba(0, 0, 0, 0.08)',
  transparentBorder: 'rgba(0, 0, 0, 0.08)',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.08)',
  // Used in cards gradient overlay; keep it subtle in white mode
  gradientOverlay: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.95)'],
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 12,
  },
};
