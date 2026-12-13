import { heroui } from "@heroui/theme/plugin";

export default heroui({
  defaultTheme: "light",
  themes: {
    light: {
      colors: {
        background: "#FFFFFF",
        foreground: "#0F172A",
        primary: {
          DEFAULT: "#2563EB",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#0D9488",
          foreground: "#FFFFFF",
        },
      },
    },
  },
});
