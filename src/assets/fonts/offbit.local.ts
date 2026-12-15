import localFont from "next/font/local";

const offbit = localFont({
  src: "./local/OffBit-Regular.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-offbit",
  fallback: ["ui-monospace", "monospace"],
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

export const brandFontClassName = offbit.variable;
