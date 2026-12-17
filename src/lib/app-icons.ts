import type { MetadataRoute } from "next";

/**
 * Home-screen icons for both apps: the Learners lion's head on brand teal (founder,
 * 11 December 2026). The head sits inside the middle circle, so Android may round the
 * corners ("maskable") without cutting the lion.
 */
export const LION_ICONS: NonNullable<MetadataRoute.Manifest["icons"]> = [
  { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
  { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];
