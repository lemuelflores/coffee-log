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
  aqua: {
    50: "#f0f9ff",
    100: "#e0f2fe",
    200: "#bae6fd",
    300: "#7dd3fc",
    400: "#38bdf8",
    500: "#14b5eb",
    600: "#12a3d3",
    700: "#1091bc",
    800: "#0369a1",
    900: "#075985",
    950: "#082f49",
    border: "#14aee1",
    borderHover: "#129cca",
    borderActive: "#0e8ab4",
  },
};

export const semantic = {
  transitionDuration: "0.3s",
  focusRing: {
    width: "2px",
    style: "solid",
    color: "{sky.600}",
    offset: "2px",
    shadow: "0 0 0 2px color-mix(in srgb, {sky.400} 25%, transparent)",
  },
  disabledOpacity: "0.5",
  iconSize: "1rem",
  anchorGutter: "2px",
  primary: {
    50: "{aqua.50}",
    100: "{aqua.100}",
    200: "{aqua.200}",
    300: "{aqua.300}",
    400: "{aqua.400}",
    500: "{aqua.500}",
    600: "{aqua.600}",
    700: "{aqua.700}",
    800: "{aqua.800}",
    900: "{aqua.900}",
    950: "{aqua.950}",
  },
  content: {
    borderRadius: "{border.radius.lg}",
  },
  formField: {
    paddingX: "0.875rem",
    paddingY: "0.625rem",
    borderRadius: "{border.radius.xl}",
    shadow: "var(--shadow-sm)",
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
      shadow: "var(--shadow-glow)",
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
      borderRadius: "{border.radius.md}",
    },
    optionGroup: {
      padding: "0.75rem 1rem",
      fontWeight: "600",
    },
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
      borderRadius: "{border.radius.md}",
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
      borderRadius: "{border.radius.xl}",
      shadow: "var(--shadow-lg)",
    },
    popover: {
      borderRadius: "{border.radius.xl}",
      padding: "1.25rem",
      shadow: "var(--shadow-lg)",
    },
    modal: {
      borderRadius: "{border.radius.3xl}",
      padding: "1.5rem",
      shadow: "var(--shadow-xl)",
    },
    navigation: {
      shadow: "var(--shadow-md)",
    },
  },
  colorScheme: {
    light: {
      surface: {
        0: "#ffffff",
        50: "{slate.50}",
        100: "{slate.100}",
        200: "{slate.200}",
        300: "{slate.300}",
        400: "{slate.400}",
        500: "{slate.500}",
        600: "{slate.600}",
        700: "{slate.700}",
        800: "{slate.800}",
        900: "{slate.900}",
        950: "{slate.950}",
      },
      primary: {
        color: "{primary.500}",
        contrastColor: "{surface.0}",
        hoverColor: "{primary.600}",
        activeColor: "{primary.700}",
      },
      highlight: {
        background: "{sky.50}",
        focusBackground: "{sky.100}",
        color: "{sky.700}",
        focusColor: "{sky.800}",
      },
      mask: {
        background: "color-mix(in srgb, {slate.900} 28%, transparent)",
        color: "{surface.50}",
      },
      formField: {
        background: "{surface.0}",
        disabledBackground: "{surface.100}",
        filledBackground: "{surface.50}",
        filledHoverBackground: "{surface.0}",
        filledFocusBackground: "{surface.0}",
        borderColor: "{surface.300}",
        hoverBorderColor: "{sky.300}",
        focusBorderColor: "{sky.500}",
        invalidBorderColor: "{rose.500}",
        color: "{surface.900}",
        disabledColor: "{surface.500}",
        placeholderColor: "{surface.400}",
        invalidPlaceholderColor: "{rose.600}",
        floatLabelColor: "{surface.500}",
        floatLabelFocusColor: "{sky.600}",
        floatLabelActiveColor: "{surface.500}",
        floatLabelInvalidColor: "{rose.600}",
        iconColor: "{sky.500}",
        shadow: "var(--shadow-xs)",
      },
      text: {
        color: "{surface.900}",
        hoverColor: "{surface.950}",
        mutedColor: "{surface.500}",
        hoverMutedColor: "{surface.600}",
      },
      content: {
        background: "{surface.0}",
        hoverBackground: "color-mix(in srgb, {surface.50} 85%, transparent)",
        borderColor: "color-mix(in srgb, {surface.400} 35%, transparent)",
        color: "{text.color}",
        hoverColor: "{text.hover.color}",
      },
      overlay: {
        select: {
          background: "{surface.0}",
          borderColor: "color-mix(in srgb, {surface.400} 45%, transparent)",
          color: "{text.color}",
        },
        popover: {
          background: "{surface.0}",
          borderColor: "color-mix(in srgb, {surface.400} 45%, transparent)",
          color: "{text.color}",
        },
        modal: {
          background: "{surface.0}",
          borderColor: "{sky.200}",
          color: "{text.color}",
        },
      },
      list: {
        option: {
          focusBackground: "{sky.50}",
          selectedBackground: "{sky.100}",
          selectedFocusBackground: "{sky.200}",
          color: "{text.color}",
          focusColor: "{text.hover.color}",
          selectedColor: "{sky.600}",
          selectedFocusColor: "{sky.700}",
          icon: {
            color: "{sky.400}",
            focusColor: "{sky.400}",
          },
        },
        optionGroup: {
          background: "transparent",
          color: "{text.muted.color}",
        },
      },
      navigation: {
        item: {
          focusBackground: "{sky.50}",
          activeBackground: "{sky.100}",
          color: "{surface.700}",
          focusColor: "{text.color}",
          activeColor: "{sky.600}",
          icon: {
            color: "{sky.400}",
            focusColor: "{sky.400}",
            activeColor: "{sky.600}",
          },
        },
        submenuLabel: {
          background: "transparent",
          color: "{text.muted.color}",
        },
        submenuIcon: {
          color: "{sky.400}",
          focusColor: "{sky.400}",
          activeColor: "{sky.600}",
        },
      },
    },
  },
};

export const components = {
  button: {
    root: {
      paddingX: "0.9rem",
      paddingY: "0.525rem",
      borderRadius: "{border.radius.xl}",
    },
    colorScheme: {
      light: {
        root: {
          primary: {
            borderColor: "{aqua.border}",
            hoverBorderColor: "{aqua.border.hover}",
            activeBorderColor: "{aqua.border.active}",
          },
          secondary: {
            background: "{surface.100}",
            hoverBackground: "{surface.200}",
            activeBackground: "{surface.300}",
            borderColor: "{surface.200}",
            hoverBorderColor: "{surface.300}",
            activeBorderColor: "{surface.400}",
            color: "{surface.700}",
            hoverColor: "{surface.800}",
            activeColor: "{surface.900}",
          },
        },
        text: {
          primary: {
            hoverBackground: "{sky.50}",
            activeBackground: "{sky.100}",
            color: "{sky.700}",
          },
        },
        outlined: {
          primary: {
            hoverBackground: "{sky.50}",
            activeBackground: "{sky.100}",
            borderColor: "{sky.400}",
            color: "{sky.700}",
          },
        },
      },
    },
  },
  tag: {
    root: {
      borderRadius: "{border.radius.md}",
      padding: "0.25rem 0.625rem",
      fontSize: "0.75rem",
      fontWeight: "500",
    },
    colorScheme: {
      light: {
        info: {
          background: "{sky.50}",
          color: "{sky.600}",
        },
        success: {
          background: "{green.100}",
          color: "{green.700}",
        },
        warn: {
          background: "{amber.50}",
          color: "{amber.700}",
        },
        danger: {
          background: "{rose.50}",
          color: "{rose.700}",
        },
        contrast: {
          background: "{surface.900}",
          color: "{surface.0}",
        },
      },
    },
  },
  dialog: {
    header: {
      padding: "1.5rem 1.5rem 0.75rem",
    },
    title: {
      fontSize: "1rem",
      fontWeight: "600",
    },
    content: {
      padding: "0.75rem 1.5rem",
    },
    footer: {
      padding: "0.75rem 1.5rem 1.5rem",
    },
  },
};

export const preset = definePreset(Aura, {
  primitive,
  semantic,
  components,
});
