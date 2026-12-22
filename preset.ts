import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";

export const primitive = {
  borderRadius: {
    none: "0",
    xs: "2px",
    sm: "0.25rem",
    md: "0.375rem",
    lg: "0.5rem",
    xl: "0.75rem",
    "2xl": "1rem",
    "3xl": "1.25rem",
    full: "9999px",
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
  transitionDuration: "0.2s",
  focusRing: {
    width: "2px",
    style: "solid",
    color: "{sky.600}",
    offset: "2px",
    shadow: "0 0 0 2px color-mix(in srgb, {sky.400} 25%, transparent)",
  },
  disabledOpacity: "0.5",
  iconSize: "0.875rem",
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
    paddingY: "0.5625rem",
    borderRadius: "{border.radius.xl}",
    shadow: "var(--shadow-sm)",
    sm: {
      fontSize: "0.8125rem",
      paddingX: "0.75rem",
      paddingY: "0.4375rem",
    },
    lg: {
      fontSize: "1rem",
      paddingX: "1rem",
      paddingY: "0.6875rem",
    },
    focusRing: {
      width: "0",
      style: "solid",
      color: "transparent",
      offset: "0px",
      shadow: "var(--shadow-glow)",
    },
    transitionDuration: "0.2s",
  },
  list: {
    padding: "0.375rem",
    gap: "0.125rem",
    header: {
      padding: "0.75rem 1rem 0.375rem 1rem",
    },
    option: {
      padding: "0.5rem 0.75rem",
      borderRadius: "{border.radius.lg}",
    },
    optionGroup: {
      padding: "0.5rem 0.75rem",
      fontWeight: "600",
    },
  },
  mask: {
    transitionDuration: "0.3s",
  },
  navigation: {
    list: {
      padding: "0.375rem",
      gap: "0.125rem",
    },
    item: {
      padding: "0.5rem 0.75rem",
      borderRadius: "{border.radius.lg}",
      gap: "0.5rem",
    },
    submenuLabel: {
      padding: "0.5rem 0.75rem",
      fontWeight: "600",
    },
    submenuIcon: {
      size: "0.875rem",
    },
  },
  overlay: {
    select: {
      borderRadius: "{border.radius.2xl}",
      shadow: "var(--shadow-lg)",
    },
    popover: {
      borderRadius: "{border.radius.2xl}",
      padding: "1rem",
      shadow: "var(--shadow-lg)",
    },
    modal: {
      borderRadius: "{border.radius.2xl}",
      padding: "1.25rem",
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
        color: "#1e2430",
        disabledColor: "{surface.500}",
        placeholderColor: "{surface.400}",
        invalidPlaceholderColor: "{rose.600}",
        floatLabelColor: "{surface.500}",
        floatLabelFocusColor: "{sky.700}",
        floatLabelActiveColor: "#526075",
        floatLabelInvalidColor: "{rose.600}",
        iconColor: "{sky.600}",
        shadow: "var(--shadow-xs)",
      },
      text: {
        color: "#1e2430",
        hoverColor: "{surface.950}",
        mutedColor: "#526075",
        hoverMutedColor: "#1e2430",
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
          borderColor: "{surface.200}",
          color: "{text.color}",
        },
        popover: {
          background: "{surface.0}",
          borderColor: "{surface.200}",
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
          selectedColor: "{sky.800}",
          selectedFocusColor: "{sky.900}",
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
      paddingX: "0.875rem",
      paddingY: "0.5625rem",
      gap: "0.4375rem",
      borderRadius: "{border.radius.xl}",
      iconOnlyWidth: "2.5rem",
      label: { fontWeight: "500" },
      sm: {
        fontSize: "0.8125rem",
        paddingX: "0.75rem",
        paddingY: "0.375rem",
        iconOnlyWidth: "2rem",
      },
      lg: {
        fontSize: "0.9375rem",
        paddingX: "1.125rem",
        paddingY: "0.6875rem",
        iconOnlyWidth: "2.75rem",
      },
    },
    colorScheme: {
      light: {
        root: {
          primary: {
            borderColor: "{aqua.border}",
            hoverBorderColor: "{aqua.border.hover}",
            activeBorderColor: "{aqua.border.active}",
            focusRing: { color: "{sky.600}", shadow: "none" },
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
          info: {
            background: "{sky.500}",
            hoverBackground: "{sky.600}",
            activeBackground: "{sky.700}",
            borderColor: "{sky.500}",
            hoverBorderColor: "{sky.600}",
            activeBorderColor: "{sky.700}",
            color: "#ffffff",
            hoverColor: "#ffffff",
            activeColor: "#ffffff",
            focusRing: { color: "{sky.600}", shadow: "none" },
          },
          success: {
            background: "{emerald.500}",
            hoverBackground: "{emerald.600}",
            activeBackground: "{emerald.700}",
            borderColor: "{emerald.500}",
            hoverBorderColor: "{emerald.600}",
            activeBorderColor: "{emerald.700}",
            color: "#ffffff",
            hoverColor: "#ffffff",
            activeColor: "#ffffff",
            focusRing: { color: "{emerald.600}", shadow: "none" },
          },
          warn: {
            background: "{amber.500}",
            hoverBackground: "{amber.600}",
            activeBackground: "{amber.700}",
            borderColor: "{amber.500}",
            hoverBorderColor: "{amber.600}",
            activeBorderColor: "{amber.700}",
            color: "#ffffff",
            hoverColor: "#ffffff",
            activeColor: "#ffffff",
            focusRing: { color: "{amber.600}", shadow: "none" },
          },
          danger: {
            background: "{rose.500}",
            hoverBackground: "{rose.600}",
            activeBackground: "{rose.700}",
            borderColor: "{rose.500}",
            hoverBorderColor: "{rose.600}",
            activeBorderColor: "{rose.700}",
            color: "#ffffff",
            hoverColor: "#ffffff",
            activeColor: "#ffffff",
            focusRing: { color: "{rose.600}", shadow: "none" },
          },
        },
        text: {
          primary: {
            hoverBackground: "{sky.50}",
            activeBackground: "{sky.100}",
            color: "{sky.700}",
          },
          secondary: {
            hoverBackground: "{sky.50}",
            activeBackground: "{sky.100}",
            color: "{surface.500}",
          },
          danger: {
            hoverBackground: "{rose.50}",
            activeBackground: "{rose.100}",
            color: "{rose.600}",
          },
        },
        outlined: {
          primary: {
            hoverBackground: "{sky.50}",
            activeBackground: "{sky.100}",
            borderColor: "{sky.300}",
            color: "{sky.700}",
          },
          secondary: {
            hoverBackground: "{surface.50}",
            activeBackground: "{surface.100}",
            borderColor: "{surface.300}",
            color: "{surface.700}",
          },
          danger: {
            hoverBackground: "{rose.50}",
            activeBackground: "{rose.100}",
            borderColor: "{rose.300}",
            color: "{rose.700}",
          },
        },
      },
    },
    css: `
      .p-button {
        box-shadow: var(--shadow-xs);
        font-size: 0.875rem;
        line-height: 1.35;
        letter-spacing: -0.005em;
      }
      .p-button-icon {
        font-size: 0.875rem;
      }
      .p-button-sm {
        font-size: var(--p-button-sm-font-size);
      }
      .p-button-sm .p-button-icon {
        font-size: var(--p-button-sm-font-size);
      }
      .p-button-lg {
        font-size: var(--p-button-lg-font-size);
      }
      .p-button-lg .p-button-icon {
        font-size: var(--p-button-lg-font-size);
      }
      .p-button-text,
      .p-button-link {
        box-shadow: none;
      }
    `,
  },
  confirmdialog: {
    icon: { size: "1.25rem", color: "{rose.500}" },
    content: { gap: "0.75rem" },
    css: `
      .p-confirmdialog-message {
        font-size: 0.875rem;
        line-height: 1.5;
      }
    `,
  },
  datepicker: {
    panel: {
      borderRadius: "{border.radius.2xl}",
      borderColor: "{sky.200}",
      padding: "0.875rem",
      shadow: "var(--shadow-lg)",
    },
    header: { borderColor: "{surface.200}", padding: "0 0 0.5rem 0" },
    title: { gap: "0.375rem", fontWeight: "600" },
    dropdown: {
      width: "2.25rem",
      borderColor: "{form.field.border.color}",
      hoverBorderColor: "{sky.300}",
      activeBorderColor: "{sky.400}",
    },
    selectMonth: {
      hoverBackground: "{sky.50}",
      hoverColor: "{sky.800}",
      borderRadius: "{border.radius.lg}",
    },
    selectYear: {
      hoverBackground: "{sky.50}",
      hoverColor: "{sky.800}",
      borderRadius: "{border.radius.lg}",
    },
    weekDay: {
      padding: "0.25rem",
      fontWeight: "500",
      color: "{text.muted.color}",
    },
    date: {
      width: "2rem",
      height: "2rem",
      padding: "0.125rem",
      hoverBackground: "{sky.50}",
      hoverColor: "{sky.800}",
      selectedBackground: "{primary.color}",
      selectedColor: "{primary.contrast.color}",
    },
    timePicker: {
      borderColor: "{surface.200}",
      padding: "0.625rem 0 0 0",
      gap: "0.5rem",
      buttonGap: "0.125rem",
    },
    colorScheme: {
      light: {
        dropdown: {
          background: "{sky.50}",
          hoverBackground: "{sky.100}",
          activeBackground: "{sky.200}",
          color: "{sky.700}",
          hoverColor: "{sky.800}",
          activeColor: "{sky.900}",
        },
        today: { background: "{sky.100}", color: "{sky.800}" },
      },
    },
    css: `
      .p-datepicker-title {
        font-size: 0.875rem;
        letter-spacing: -0.01em;
      }
      .p-datepicker-weekday {
        font-size: 0.75rem;
      }
      .p-datepicker-day-view {
        font-size: 0.8125rem;
        font-variant-numeric: tabular-nums;
      }
      .p-datepicker-time-picker span {
        font-size: 0.875rem;
        font-variant-numeric: tabular-nums;
      }
    `,
  },
  floatlabel: {
    root: {
      fontWeight: "400",
      active: { fontSize: "0.75rem", fontWeight: "500" },
    },
    on: {
      borderRadius: "{border.radius.sm}",
      active: { background: "{form.field.background}", padding: "0 0.375rem" },
    },
    css: `
      .p-floatlabel label {
        font-size: 0.875rem;
      }
    `,
  },
  inputnumber: {
    button: { width: "2.25rem" },
    colorScheme: {
      light: {
        button: {
          background: "#f4f8fc",
          hoverBackground: "{sky.50}",
          activeBackground: "{sky.100}",
          borderColor: "{form.field.border.color}",
          hoverBorderColor: "{sky.300}",
          activeBorderColor: "{sky.400}",
          color: "{surface.600}",
          hoverColor: "{sky.700}",
          activeColor: "{sky.800}",
        },
      },
    },
    css: `
      .p-inputnumber-input {
        font-variant-numeric: tabular-nums;
      }
    `,
  },
  inputtext: {
    css: `
      .p-inputtext {
        font-size: 0.875rem;
        line-height: 1.43;
      }
      .p-inputtext-sm {
        font-size: var(--p-inputtext-sm-font-size);
      }
      .p-inputtext-lg {
        font-size: var(--p-inputtext-lg-font-size);
      }
    `,
  },
  menu: {
    root: {
      borderRadius: "{border.radius.2xl}",
      borderColor: "{surface.200}",
      shadow: "var(--shadow-lg)",
    },
    list: { padding: "0.375rem", gap: "2px" },
    item: {
      padding: "0.5rem 0.75rem",
      borderRadius: "{border.radius.lg}",
      gap: "0.5rem",
      focusBackground: "{sky.50}",
      color: "{surface.700}",
      focusColor: "{sky.900}",
      icon: { color: "{surface.400}", focusColor: "{sky.600}" },
    },
    css: `
      .p-menu {
        min-width: 10.5rem;
      }
      .p-menu-item-link {
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.35;
      }
      .p-menu-item-icon {
        font-size: 0.8125rem;
      }
    `,
  },
  message: {
    root: { borderRadius: "{border.radius.xl}" },
    content: { padding: "0.5rem 0.75rem", gap: "0.5rem" },
    text: {
      fontSize: "0.875rem",
      fontWeight: "500",
      sm: { fontSize: "0.75rem" },
    },
    colorScheme: {
      light: {
        info: {
          background: "{sky.50}",
          borderColor: "{sky.200}",
          color: "{sky.700}",
          simple: { color: "{sky.700}" },
          outlined: { color: "{sky.700}", borderColor: "{sky.600}" },
          closeButton: {
            hoverBackground: "{sky.100}",
            focusRing: { color: "{sky.600}", shadow: "none" },
          },
        },
        success: {
          background: "{emerald.50}",
          borderColor: "{emerald.200}",
          color: "{emerald.700}",
          simple: { color: "{emerald.700}" },
          outlined: { color: "{emerald.700}", borderColor: "{emerald.600}" },
          closeButton: {
            hoverBackground: "{emerald.100}",
            focusRing: { color: "{emerald.600}", shadow: "none" },
          },
        },
        warn: {
          background: "{amber.50}",
          borderColor: "{amber.200}",
          color: "{amber.700}",
          simple: { color: "{amber.700}" },
          outlined: { color: "{amber.700}", borderColor: "{amber.600}" },
          closeButton: {
            hoverBackground: "{amber.100}",
            focusRing: { color: "{amber.600}", shadow: "none" },
          },
        },
        error: {
          background: "{rose.50}",
          borderColor: "{rose.200}",
          color: "{rose.600}",
          simple: { color: "{rose.600}" },
          outlined: { color: "{rose.600}", borderColor: "{rose.600}" },
          closeButton: {
            hoverBackground: "{rose.100}",
            focusRing: { color: "{rose.600}", shadow: "none" },
          },
        },
      },
    },
    css: `
      .p-message-text {
        line-height: 1.4;
      }
      .p-message-simple {
        margin-top: 0.25rem;
      }
    `,
  },
  rating: {
    root: { gap: "0.25rem" },
    icon: {
      size: "1rem",
      color: "{surface.300}",
      hoverColor: "{pink.500}",
      activeColor: "{pink.400}",
    },
  },
  select: {
    dropdown: { width: "2.25rem", color: "{surface.500}" },
    clearIcon: { color: "{surface.400}" },
    list: { padding: "0.375rem", gap: "2px" },
    option: { padding: "0.5rem 0.75rem", borderRadius: "{border.radius.lg}" },
    checkmark: { color: "{sky.700}" },
    css: `
      .p-select-label {
        font-size: 0.875rem;
        line-height: 1.43;
      }
      .p-select-option {
        font-size: 0.875rem;
        line-height: 1.35;
      }
    `,
  },
  textarea: {
    css: `
      .p-textarea {
        font-size: 0.875rem;
        line-height: 1.5;
      }
    `,
  },
  toast: {
    root: { width: "22rem", borderRadius: "{border.radius.2xl}" },
    content: { padding: "0.75rem 1rem", gap: "0.625rem" },
    text: { gap: "0.1875rem" },
    icon: { size: "1rem" },
    summary: { fontSize: "0.875rem", fontWeight: "600" },
    detail: { fontSize: "0.8125rem", fontWeight: "400" },
    closeButton: { width: "1.625rem", height: "1.625rem" },
    closeIcon: { size: "0.8125rem" },
    colorScheme: {
      light: {
        root: { blur: "10px" },
        info: {
          background: "{sky.50}",
          borderColor: "{sky.200}",
          color: "{sky.700}",
          detailColor: "{text.muted.color}",
          shadow: "var(--shadow-lg)",
          closeButton: {
            hoverBackground: "{sky.100}",
            focusRing: { color: "{sky.600}", shadow: "none" },
          },
        },
        success: {
          background: "{emerald.50}",
          borderColor: "{emerald.200}",
          color: "{emerald.700}",
          detailColor: "{text.muted.color}",
          shadow: "var(--shadow-lg)",
          closeButton: {
            hoverBackground: "{emerald.100}",
            focusRing: { color: "{emerald.600}", shadow: "none" },
          },
        },
        warn: {
          background: "{amber.50}",
          borderColor: "{amber.200}",
          color: "{amber.700}",
          detailColor: "{text.muted.color}",
          shadow: "var(--shadow-lg)",
          closeButton: {
            hoverBackground: "{amber.100}",
            focusRing: { color: "{amber.600}", shadow: "none" },
          },
        },
        error: {
          background: "{rose.50}",
          borderColor: "{rose.200}",
          color: "{rose.700}",
          detailColor: "{text.muted.color}",
          shadow: "var(--shadow-lg)",
          closeButton: {
            hoverBackground: "{rose.100}",
            focusRing: { color: "{rose.600}", shadow: "none" },
          },
        },
        secondary: {
          background: "{surface.100}",
          borderColor: "{surface.200}",
          color: "{surface.600}",
          detailColor: "{text.muted.color}",
          shadow: "var(--shadow-lg)",
          closeButton: {
            hoverBackground: "{surface.200}",
            focusRing: { color: "{surface.600}", shadow: "none" },
          },
        },
        contrast: {
          background: "{surface.900}",
          borderColor: "{surface.950}",
          color: "{surface.0}",
          detailColor: "{surface.0}",
          shadow: "var(--shadow-lg)",
          closeButton: {
            hoverBackground: "{surface.800}",
            focusRing: { color: "{surface.0}", shadow: "none" },
          },
        },
      },
    },
    css: `
      .p-toast {
        max-width: calc(100vw - 2rem);
      }
      .p-toast-summary {
        line-height: 1.35;
      }
      .p-toast-detail {
        line-height: 1.4;
      }
    `,
  },
  tag: {
    root: {
      borderRadius: "{border.radius.full}",
      roundedBorderRadius: "{border.radius.full}",
      padding: "0.1875rem 0.625rem",
      gap: "0.25rem",
      fontSize: "0.75rem",
      fontWeight: "500",
    },
    colorScheme: {
      light: {
        primary: { background: "{aqua.50}", color: "{aqua.800}" },
        secondary: { background: "{surface.100}", color: "{surface.700}" },
        info: {
          background: "{sky.100}",
          color: "{sky.900}",
        },
        success: {
          background: "{emerald.50}",
          color: "{emerald.700}",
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
    css: `
      .p-tag {
        border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
        line-height: 1.25;
      }
    `,
  },
  dialog: {
    header: {
      padding: "1rem 1.25rem",
    },
    title: {
      fontSize: "1rem",
      fontWeight: "600",
    },
    content: {
      padding: "1.25rem",
    },
    footer: {
      padding: "0.875rem 1.25rem",
      gap: "0.5rem",
    },
    css: `
      .p-dialog {
        overflow: hidden;
      }
      .p-dialog-header {
        background: linear-gradient(
          90deg,
          color-mix(in srgb, var(--p-sky-100) 85%, transparent) 0%,
          color-mix(in srgb, var(--p-pink-50) 70%, transparent) 100%
        );
        border-bottom: 1px solid var(--rule);
      }
      .p-dialog-close-button {
        --p-button-text-secondary-color: var(--p-sky-700);
        --p-button-text-secondary-hover-background: var(--p-sky-100);
        --p-button-text-secondary-active-background: var(--p-sky-200);
      }
      .p-dialog-title {
        letter-spacing: -0.015em;
        line-height: 1.35;
      }
      .p-dialog-footer {
        background: var(--p-dialog-background);
        border-top: 1px solid var(--rule);
      }
    `,
  },
};

export const preset = definePreset(Aura, {
  primitive,
  semantic,
  components,
});
