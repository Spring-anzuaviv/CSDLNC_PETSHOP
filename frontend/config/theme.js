// Theme Configuration for Pet Clinic Management System
export const theme = {
  colors: {
    primary: "#4C3B8D",
    primary_light: "#6B5BA8",
    primary_dark: "#3D2E70",

    accent: "#F4A460",
    accent_light: "#FFB87A",
    accent_dark: "#E8894A",

    background: "#FAFAF9",
    foreground: "#2B2B2B",
    card: "#FFFFFF",
    border: "#E8E8E7",
    muted: "#F0F0EF",
    muted_foreground: "#666666",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",

    // Brand specific
    medical_blue: "#0891B2",
    pet_green: "#06B6D4",
  },

  typography: {
    fontSizeBase: "16px",
    fontSizeLg: "18px",
    fontSizeSm: "14px",
    fontSizeXs: "12px",
    fontSizeXl: "20px",
    fontSize2xl: "24px",
    fontSize3xl: "28px",

    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightSemibold: 600,
    fontWeightBold: 700,

    lineHeightNormal: "1.5",
    lineHeightRelaxed: "1.625",
    lineHeightLoose: "2",
  },

  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    "2xl": "48px",
  },

  borderRadius: "10px",

  roles: {
    CUSTOMER: "customer",
    RECEPTIONIST: "receptionist",
    VETERINARIAN: "veterinarian",
    MANAGER: "manager",
    DIRECTOR: "director",
  },

  mockDataSettings: {
    defaultPageSize: 10,
    defaultCurrency: "VNĐ",
  },
}

export const roleColors = {
  customer: "#06B6D4",
  receptionist: "#8B5CF6",
  veterinarian: "#EC4899",
  manager: "#F59E0B",
  director: "#EF4444",
}

export const statusColors = {
  pending: "#F59E0B",
  confirmed: "#10B981",
  completed: "#0891B2",
  cancelled: "#EF4444",
  active: "#06B6D4",
  inactive: "#9CA3AF",
}
