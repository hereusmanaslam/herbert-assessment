import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import simpleImportSort from "eslint-plugin-simple-import-sort";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
    },
  },
  {
    files: [
      "eslint.config.mjs",
      "postcss.config.mjs",
      "vitest.config.mts",
      "playwright.config.ts",
      "next.config.ts",
      "e2e/**/*.ts",
    ],
    rules: {
      "@typescript-eslint/consistent-type-imports": "off",
      "simple-import-sort/exports": "off",
      "no-restricted-syntax": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ExportDefaultDeclaration",
          message:
            "Use named exports in src/. Next.js route files in app/ may re-export default only.",
        },
      ],
    },
  },
  {
    files: ["src/**/*.d.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
]);

export default eslintConfig;
