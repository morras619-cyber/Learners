// Lint rules for the native app (React Native through Expo).
//
// The website has its own rules (../eslint.config.mjs), written for Next.js in the browser.
// Two of those do not fit a React Native app, so the website check leaves mobile/ to this file:
// - @typescript-eslint/no-require-imports: React Native loads pictures with require("./x.png"),
//   and the tests and helpers here are CommonJS (.cjs) files.
// - jsx-a11y/alt-text: React Native's <Image> has no alt attribute. Screen readers skip an
//   image unless it is given accessible and an accessibilityLabel.
// Everything that guards correctness stays on: ESLint's recommended rules (undefined names,
// unused variables, unreachable code and the rest) and React's rules of hooks, refs and
// effects, all as errors.
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
  { ignores: ["node_modules/**", "dist*/**", ".expo/**"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,cjs,mjs}"],
    plugins: { "react-hooks": reactHooks },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      // React Native provides these as globals alongside the Node-style ones.
      globals: {
        ...globals.node,
        __DEV__: "readonly",
        fetch: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-hooks/exhaustive-deps": "error",
      // `import React` is Expo's convention; the automatic JSX runtime no longer needs it.
      "no-unused-vars": ["error", { caughtErrors: "none", varsIgnorePattern: "^React$" }],
    },
  },
  { files: ["**/*.cjs"], languageOptions: { sourceType: "commonjs" } },
];
