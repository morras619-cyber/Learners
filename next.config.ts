import type { NextConfig } from "next";
import { noIndexHeaders } from "./src/lib/no-index";

// Security headers for every response.
//
// Content-Security-Policy: the browser may only load scripts, styles, images, fonts and data
// from our own site. Nothing from third parties (no trackers, analytics, external fonts or
// scripts) can run, even by mistake. Inline scripts are allowed because Next.js needs them
// for partial prerendering; the stricter "nonce" approach does not work with it (see
// node_modules/next/dist/docs/app/guides/content-security-policy.md). In development React
// also needs 'unsafe-eval' for error overlays; production does not.
const isDev = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  // data: lets the Pizza Shop game use the fonts packed inside it (never a font from elsewhere).
  "font-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Browsers that have visited over https keep using https for a year.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Server code reads two data files at runtime. Their reads take a path argument (tests pass
  // another file), which the bundler cannot pin down, so those calls carry
  // "turbopackIgnore" and the files are listed here instead. Without this the bundler traced the
  // whole repository (docs, mobile, design files: about 750 MB per page), over Vercel's 250 MB
  // limit, and the preview deployment failed. scripts/build/check-trace-size.mjs guards it.
  outputFileTracingIncludes: {
    "/*": ["data/exams/blueprints.json", "data/diagnostics/grade6_fractions_ideas.json"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: [...securityHeaders, ...noIndexHeaders(process.env)] }];
  },
};

export default nextConfig;
