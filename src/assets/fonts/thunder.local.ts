import localFont from "next/font/local";

const thunder = localFont({
  src: [
    { path: "./local/Thunder-BoldLC.woff2", weight: "700", style: "normal" },
    { path: "./local/Thunder-ExtraBoldLC.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-thunder",
  fallback: ["system-ui", "sans-serif"],
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

export const brandFontClassName = thunder.variable;
