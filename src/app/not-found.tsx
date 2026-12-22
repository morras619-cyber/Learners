import type { Metadata } from "next";
import { ErrorScreen } from "@/components/ErrorScreen";

export const metadata: Metadata = { title: "Page not found - Learners" };

/** Any address that does not exist (Next.js answers with status 404). */
export default function NotFound() {
  return (
    <ErrorScreen
      title="We can't find that page"
      message="The link may be old, or the address may have a typing mistake."
    />
  );
}
