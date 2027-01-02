import { notFound } from "next/navigation";

/**
 * Any address under /kids that no page answers. Every real page is more exact, so it always goes
 * first. Outside src/app/kids, so that with the switch off nothing of the children's pages is
 * added: see not-found.tsx beside this file.
 */
export default function LostKidsPage(): never {
  notFound();
}
