import type { MetadataRoute } from "next";

/**
 * The parents' app ("Learners"). Children's screens link their own app instead
 * (src/app/kids/app.webmanifest), so a family can add both to a home screen (Stage 41).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Learners - CAPS practice for Grades 1-7",
    short_name: "Learners",
    description: "Practice aligned to the South African CAPS curriculum, Grades 1-7.",
    start_url: "/account",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1d4ed8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
