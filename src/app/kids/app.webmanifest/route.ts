/**
 * The children's app ("Learners Kids", Stage 41): opens at "Who is learning?" and stays on the
 * children's pages. Linked from every page under /kids (see ../layout.tsx).
 */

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
      icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
