import type { MetadataRoute } from "next";
import { LION_ICONS } from "@/lib/app-icons";

/**
 * The parents' app ("Wraggies"). Children's screens link their own app instead
 * (src/app/kids/app.webmanifest), so a family can add both to a home screen (Stage 41).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Wraggies - CAPS practice for Grades 1-7",
    short_name: "Wraggies",
    description:
      "Wraggies: Nou verstaan ek! Practice aligned to the South African CAPS curriculum, Grades 1-7.",
    start_url: "/account",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#105b56",
    icons: LION_ICONS,
  };
}
