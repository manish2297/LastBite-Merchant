export const theme = {
  colors: {
    // Warm off-white / light cream background as in video
    background: '#F7F8F4',
    backgroundSubtle: '#EFF1EB',
    surface: '#FFFFFF',
    surfaceMuted: '#F3F4F0',
    border: '#E5E7EB',
    borderLight: '#ECEEE7',

    // Deep forest green for primary buttons, active tabs, strong brand accents
    forestGreen: '#164E24',
    forestGreenHover: '#0F3A1A',
    forestGreenMuted: '#245C33',

    // Bright leaf green for QR codes, active badges, status indicators
    accentGreen: '#22C55E',
    accentGreenLight: '#4ADE80',
    accentGreenGlow: '#DCFCE7',
    accentGreenBorder: '#86EFAC',

    // Pastel card category backgrounds (from video 00:01 - 00:02)
    cards: {
      Bakery: {
        bg: '#FEF08A',       // Soft warm yellow
        pill: '#CA8A04',
        accent: '#854D0E',
        emoji: '🥐',
        tag: 'Bakery',
      },
      Veg: {
        bg: '#BBF7D0',       // Soft mint / lime green
        pill: '#16A34A',
        accent: '#14532D',
        emoji: '🥗',
        tag: 'Veg Delight',
      },
      'Non-Veg': {
        bg: '#FED7AA',       // Soft warm peach / amber
        pill: '#EA580C',
        accent: '#7C2D12',
        emoji: '🍗',
        tag: 'Non-Veg Meal',
      },
      Meals: {
        bg: '#E9D5FF',       // Soft pastel purple
        pill: '#9333EA',
        accent: '#581C87',
        emoji: '🍱',
        tag: 'Chef Box',
      },
      Pasta: {
        bg: '#FBCFE8',       // Soft pastel pink
        pill: '#DB2777',
        accent: '#831843',
        emoji: '🍝',
        tag: 'Italian',
      },
      Dessert: {
        bg: '#99F6E4',       // Soft pastel teal
        pill: '#0D9488',
        accent: '#134E4A',
        emoji: '🧁',
        tag: 'Dessert',
      },
    },

    // Typography colors
    textPrimary: '#111827',
    textSecondary: '#4B5563',
    textMuted: '#9CA3AF',
    textWhite: '#FFFFFF',

    // UI Accents
    starYellow: '#FBBF24',
    badgeRed: '#EF4444',
    tagBg: '#FFFFFF',
  },
  borderRadius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 26,
    pill: 9999,
  },
  shadow: {
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 3,
    },
    button: {
      shadowColor: '#164E24',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    qr: {
      shadowColor: '#22C55E',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 6,
    }
  }
};
