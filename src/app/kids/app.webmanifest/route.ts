/**
 * The children's app ("Learners Kids", Stage 41): opens at "Who is learning?" and stays on the
 * children's pages. Linked from every page under /kids (see ../layout.tsx).
 */
import { LION_ICONS } from "@/lib/app-icons";

export function GET() {
  return new Response(
    JSON.stringify({
      id: "/kids",
      name: "Learners Kids",
      short_name: "Learners Kids",
      description: "Practise with your animal buddy.",
      start_url: "/kids",
      scope: "/kids",
      display: "standalone",
      background_color: "#fdf6e8",
      theme_color: "#0f5c57",
      icons: LION_ICONS,
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
