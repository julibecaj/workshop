import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // This Node hook is CommonJS. Keep every other lint rule active.
  {
    files: [".codex/hooks/review-gate.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".github/modernize/.runtime/**",
  ]),
]);

export default eslintConfig;
