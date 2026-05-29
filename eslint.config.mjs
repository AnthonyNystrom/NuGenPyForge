import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Build / packaging artifacts and vendored deps — not source we lint.
    "node_modules/**",
    "dist/**",
    "electron-dist/**",
    "standalone-pkg/**",
    "standalone/**",
  ]),
]);

export default eslintConfig;
