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
    // Mobile review snapshots (React Native code copied for review, e.g. review/mtl5a) follow the
    // native app's rules, not the web app's.
    "review/**",
    // Astra's A1.15 mascot package: her byte-exact, checksummed handover (browser code built by her
    // build.cjs), kept as a reference; the app's copy is mobile/livingMascot/adapters.js.
    "docs/design/intelligent-teaching/A1.15/**",
  ]),
  // CommonJS review tools (docs/reading-r1, review/mtl5a, the MTL compiler) load modules with
  // require(), which is correct for .cjs files (WUI consolidation, 17 December 2026).
  {
    files: ["**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
]);

export default eslintConfig;
