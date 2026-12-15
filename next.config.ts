import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";

// Resolve absent families before next/font reads its static source paths.
// Both Thunder cuts must be present to avoid synthesizing a missing weight.
function optionalFont(moduleName: string, ...files: string[]) {
  if (files.every((file) => existsSync(resolve("src/assets/fonts/local", file)))) {
    return {};
  }
  return { [`@/assets/fonts/${moduleName}`]: "./src/assets/fonts/brand-fonts.ts" };
}

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
    resolveAlias: {
      ...optionalFont("brand-fonts.local", "CabinetGrotesk-Variable.woff2"),
      ...optionalFont("thunder.local", "Thunder-BoldLC.woff2", "Thunder-ExtraBoldLC.woff2"),
      ...optionalFont("offbit.local", "OffBit-Regular.ttf"),
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
