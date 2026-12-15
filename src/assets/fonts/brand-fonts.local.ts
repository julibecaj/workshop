import localFont from "next/font/local";

const cabinetGrotesk = localFont({
  src: "./local/CabinetGrotesk-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-cabinet-grotesk",
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

export const brandFontClassName = cabinetGrotesk.variable;
