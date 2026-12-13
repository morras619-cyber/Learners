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
    "src/generated/**",
    // The native app (React Native) has its own lint rules and check: mobile/eslint.config.mjs,
    // run by `npm run lint` in mobile/ and by .github/workflows/mobile-ci.yml.
    "mobile/**",
  ]),
]);

export default eslintConfig;
