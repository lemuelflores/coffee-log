import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";

export const primitive = {
  borderRadius: {
    none: "0",
    xs: "2px",
    sm: "4px",
    md: "6px",
    lg: "8px",
    xl: "10px",
    "2xl": "12px",
    "3xl": "16px",
  },
  glassBorder: {
    200: "rgba(148, 163, 184, 0.35)",
    700: "rgba(71, 85, 105, 0.5)",
  },
  pearl: {
    50: "#fefefe",
    100: "#fdfdfd",
    200: "#fafafa",
    300: "#f6f6f6",
  },
  steel: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
    950: "#020617",
  },
  charcoal: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
    950: "#030712",
  },
  amber: {
    50: "#fffbeb",
    100: "#fef3c7",
    200: "#fde68a",
    300: "#fcd34d",
    400: "#fbbf24",
    500: "#f59e0b",
    600: "#d97706",
    700: "#b45309",
    800: "#92400e",
    900: "#78350f",
    950: "#451a03",
  },
  azure: {
    50: "#f0f9ff",
    100: "#e0f2fe",
    200: "#bae6fd",
    300: "#7dd3fc",
    400: "#38bdf8",
    500: "#0ea5e9",
    600: "#0284c7",
    700: "#0369a1",
    800: "#075985",
    900: "#0c4a6e",
    950: "#082f49",
  },
  sage: {
    50: "#f0fdf4",
    100: "#dcfce7",
    200: "#bbf7d0",
    300: "#86efac",
    400: "#4ade80",
    500: "#22c55e",
    600: "#16a34a",
    700: "#15803d",
    800: "#166534",
    900: "#14532d",
    950: "#052e16",
  },
  red: {
    50: "#fef2f2",
    100: "#fee2e2",
    200: "#fecaca",
    300: "#fca5a5",
    400: "#f87171",
    500: "#ef4444",
    600: "#dc2626",
    700: "#b91c1c",
    800: "#991b1b",
    900: "#7f1d1d",
    950: "#450a0a",
  },
};

export const semantic = {
  transitionDuration: "0.3s",
  focusRing: {
    width: "2px",
    style: "solid",
    color: "{azure.500}",
    offset: "2px",
    shadow: "0 0 0 2px rgba(14, 165, 233, 0.1)",
  },
  disabledOpacity: "0.5",
  iconSize: "1rem",
  anchorGutter: "2px",
  primary: {
    50: "{azure.50}",
    100: "{azure.100}",
    200: "{azure.200}",
    300: "{azure.300}",
    400: "{azure.400}",
    500: "{azure.500}",
    600: "{azure.600}",
    700: "{azure.700}",
    800: "{azure.800}",
    900: "{azure.900}",
    950: "{azure.950}",
  },
  formField: {
    paddingX: "0.875rem",
    paddingY: "0.625rem",
    borderRadius: "{borderRadius.xl}",
    shadow:
      "0 4px 6px -1px rgba(14, 165, 233, 0.06), 0 2px 4px -2px rgba(14, 165, 233, 0.04)",
    sm: {
      fontSize: "0.875rem",
      paddingX: "0.75rem",
      paddingY: "0.5rem",
    },
    lg: {
      fontSize: "1.125rem",
      paddingX: "1rem",
      paddingY: "0.75rem",
    },
    focusRing: {
      width: "0",
      style: "solid",
      color: "transparent",
      offset: "0px",
      shadow:
        "0 8px 12px -2px rgba(14, 165, 233, 0.1), 0 4px 8px -4px rgba(14, 165, 233, 0.08), 0 0 0 3px rgba(14, 165, 233, 0.05)",
    },
    transitionDuration: "0.3s",
  },
  list: {
    padding: "0.5rem",
    gap: "2px",
    header: {
      padding: "1rem 1.25rem 0.5rem 1.25rem",
    },
    option: {
      padding: "0.375rem 1rem",
      borderRadius: "{borderRadius.md}",
    },
    optionGroup: {
      padding: "0.75rem 1rem",
      fontWeight: "600",
    },
  },
  content: {
    borderRadius: "{borderRadius.lg}",
  },
  mask: {
    transitionDuration: "0.3s",
  },
  navigation: {
    list: {
      padding: "0.25rem 0",
      gap: "0",
    },
    item: {
      padding: "0.75rem 1rem",
      borderRadius: "{borderRadius.md}",
      gap: "0.75rem",
    },
    submenuLabel: {
      padding: "0.75rem 1rem",
      fontWeight: "600",
    },
    submenuIcon: {
      size: "0.875rem",
    },
  },
  overlay: {
    select: {
      borderRadius: "{borderRadius.xl}",
      shadow:
        "0 20px 25px -5px rgba(14, 165, 233, 0.1), 0 8px 10px -6px rgba(14, 165, 233, 0.05)",
    },
    popover: {
      borderRadius: "{borderRadius.xl}",
      padding: "1.25rem",
      shadow:
        "0 20px 25px -5px rgba(14, 165, 233, 0.1), 0 8px 10px -6px rgba(14, 165, 233, 0.05)",
    },
    modal: {
      borderRadius: "{borderRadius.2xl}",
      padding: "1.5rem",
      shadow: "0 25px 50px -12px rgba(14, 165, 233, 0.12)",
    },
    navigation: {
      shadow:
        "0 10px 15px -3px rgba(14, 165, 233, 0.1), 0 4px 6px -4px rgba(14, 165, 233, 0.05)",
    },
  },
  colorScheme: {
    light: {
      surface: {
        0: "{pearl.50}",
        50: "{steel.50}",
        100: "{steel.100}",
        200: "{steel.200}",
        300: "{steel.300}",
        400: "{steel.400}",
        500: "{steel.500}",
        600: "{steel.600}",
        700: "{steel.700}",
        800: "{steel.800}",
        900: "{steel.900}",
        950: "{steel.950}",
      },
      primary: {
        color: "{azure.500}",
        contrastColor: "{pearl.50}",
        hoverColor: "{azure.600}",
        activeColor: "{azure.700}",
      },
      highlight: {
        background: "{azure.50}",
        focusBackground: "{azure.100}",
        color: "{azure.700}",
        focusColor: "{azure.800}",
      },
      mask: {
        background: "color-mix(in srgb, {steel.950} 35%, transparent)",
        color: "{steel.50}",
      },
      formField: {
        background: "rgba(255, 255, 255, 0.95)",
        disabledBackground: "{steel.50}",
        filledBackground: "rgba(255, 255, 255, 0.9)",
        filledHoverBackground: "rgba(255, 255, 255, 0.95)",
        filledFocusBackground: "rgba(255, 255, 255, 1)",
        borderColor: "rgba(148, 163, 184, 0.5)",
        hoverBorderColor: "rgba(148, 163, 184, 0.5)",
        focusBorderColor: "{azure.500}",
        invalidBorderColor: "{red.500}",
        color: "{steel.900}",
        disabledColor: "{steel.500}",
        placeholderColor: "{steel.400}",
        invalidPlaceholderColor: "{red.600}",
        floatLabelColor: "{steel.500}",
        floatLabelFocusColor: "{azure.500}",
        floatLabelActiveColor: "{steel.500}",
        floatLabelInvalidColor: "{red.600}",
        iconColor: "{azure.500}",
        shadow:
          "0 4px 6px -1px rgba(14, 165, 233, 0.06), 0 2px 4px -2px rgba(14, 165, 233, 0.04)",
      },
      text: {
        color: "{steel.900}",
        hoverColor: "{steel.950}",
        mutedColor: "{steel.500}",
        hoverMutedColor: "{steel.600}",
      },
      content: {
        background: "{pearl.50}",
        hoverBackground: "color-mix(in srgb, {steel.50} 85%, transparent)",
        borderColor: "{glassBorder.200}",
        color: "{steel.900}",
        hoverColor: "{steel.950}",
      },
      overlay: {
        select: {
          background: "{pearl.50}",
          borderColor: "rgba(148, 163, 184, 0.45)",
          color: "{steel.900}",
        },
        popover: {
          background: "rgba(255, 255, 255, 0.98)",
          borderColor: "rgba(148, 163, 184, 0.45)", // Increased from 0.3 for more pronounced borders
          color: "{steel.900}",
        },
        modal: {
          background: "rgba(255, 255, 255, 0.98)",
          borderColor: "rgba(148, 163, 184, 0.45)", // Increased from 0.3 for more pronounced borders
          color: "{steel.900}",
        },
      },
      list: {
        option: {
          focusBackground: "{azure.50}",
          selectedBackground: "{azure.100}",
          selectedFocusBackground: "{azure.200}",
          color: "{steel.900}",
          focusColor: "{steel.950}",
          selectedColor: "{azure.700}",
          selectedFocusColor: "{azure.800}",
          icon: {
            color: "{azure.500}",
            focusColor: "{azure.600}",
          },
        },
        optionGroup: {
          background: "transparent",
          color: "{steel.500}",
        },
      },
      navigation: {
        item: {
          focusBackground: "{azure.50}",
          activeBackground: "{azure.100}",
          color: "{steel.700}",
          focusColor: "{steel.900}",
          activeColor: "{azure.700}",
          icon: {
            color: "{azure.500}",
            focusColor: "{azure.600}",
            activeColor: "{azure.700}",
          },
        },
        submenuLabel: {
          background: "transparent",
          color: "{steel.500}",
        },
        submenuIcon: {
          color: "{azure.500}",
          focusColor: "{azure.600}",
          activeColor: "{azure.700}",
        },
      },
    },
    dark: {
      surface: {
        0: "{steel.50}",
        50: "{steel.100}",
        100: "{steel.200}",
        200: "{steel.300}",
        300: "{steel.400}",
        400: "{steel.500}",
        500: "{steel.600}",
        600: "{steel.700}",
        700: "{steel.800}",
        800: "{charcoal.900}",
        900: "{charcoal.950}",
        950: "#000000",
      },
      primary: {
        color: "{azure.400}",
        contrastColor: "{charcoal.950}",
        hoverColor: "{azure.300}",
        activeColor: "{azure.200}",
      },
      highlight: {
        background: "color-mix(in srgb, {azure.400} 10%, transparent)",
        focusBackground: "color-mix(in srgb, {azure.400} 15%, transparent)",
        color: "{azure.200}",
        focusColor: "{azure.100}",
      },
      mask: {
        background: "color-mix(in srgb, {charcoal.950} 50%, transparent)",
        color: "{steel.50}",
      },
      formField: {
        background: "rgba(15, 23, 42, 0.9)",
        disabledBackground: "{steel.800}",
        filledBackground: "rgba(15, 23, 42, 0.95)",
        filledHoverBackground: "rgba(15, 23, 42, 0.95)",
        filledFocusBackground: "rgba(15, 23, 42, 1)",
        borderColor: "rgba(71, 85, 105, 0.4)",
        hoverBorderColor: "rgba(71, 85, 105, 0.4)", // Same as default (no hover style)
        focusBorderColor: "{azure.400}",
        invalidBorderColor: "{red.400}",
        color: "{steel.50}",
        disabledColor: "{steel.400}",
        placeholderColor: "{steel.500}",
        invalidPlaceholderColor: "{red.400}",
        floatLabelColor: "{steel.400}",
        floatLabelFocusColor: "{azure.400}",
        floatLabelActiveColor: "{steel.400}",
        floatLabelInvalidColor: "{red.400}",
        iconColor: "{steel.400}",
        shadow:
          "0 4px 6px -1px rgba(14, 165, 233, 0.08), 0 2px 4px -2px rgba(14, 165, 233, 0.06)",
      },
      text: {
        color: "{steel.50}",
        hoverColor: "{pearl.50}",
        mutedColor: "{steel.400}",
        hoverMutedColor: "{steel.300}",
      },
      content: {
        background: "{steel.900}",
        hoverBackground: "color-mix(in srgb, {charcoal.800} 75%, transparent)",
        borderColor: "{glassBorder.700}",
        color: "{steel.50}",
        hoverColor: "{pearl.50}",
      },
      overlay: {
        select: {
          background: "{steel.900}", // Changed from rgba(15, 23, 42, 0.95) to make calendar options non-opaque
          borderColor: "rgba(71, 85, 105, 0.4)",
          color: "{steel.50}",
        },
        popover: {
          background: "rgba(15, 23, 42, 0.95)",
          borderColor: "rgba(71, 85, 105, 0.4)",
          color: "{steel.50}",
        },
        modal: {
          background: "rgba(15, 23, 42, 0.95)",
          borderColor: "rgba(71, 85, 105, 0.4)",
          color: "{steel.50}",
        },
      },
      list: {
        option: {
          focusBackground: "color-mix(in srgb, {azure.400} 8%, transparent)",
          selectedBackground:
            "color-mix(in srgb, {azure.400} 10%, transparent)",
          selectedFocusBackground:
            "color-mix(in srgb, {azure.400} 15%, transparent)",
          color: "{steel.50}",
          focusColor: "{pearl.50}",
          selectedColor: "{azure.200}",
          selectedFocusColor: "{azure.100}",
          icon: {
            color: "{steel.400}",
            focusColor: "{steel.300}",
          },
        },
        optionGroup: {
          background: "transparent",
          color: "{steel.400}",
        },
      },
      navigation: {
        item: {
          focusBackground: "color-mix(in srgb, {azure.400} 8%, transparent)",
          activeBackground: "color-mix(in srgb, {azure.400} 10%, transparent)",
          color: "{steel.300}",
          focusColor: "{steel.50}",
          activeColor: "{azure.100}",
          icon: {
            color: "{steel.400}",
            focusColor: "{steel.300}",
            activeColor: "{azure.100}",
          },
        },
        submenuLabel: {
          background: "transparent",
          color: "{steel.400}",
        },
        submenuIcon: {
          color: "{steel.400}",
          focusColor: "{steel.300}",
          activeColor: "{azure.100}",
        },
      },
    },
  },
};

export const preset = definePreset(Aura, {
  primitive,
  semantic,
});
