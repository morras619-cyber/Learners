import type { Metadata } from "next";
import type { ReactNode } from "react";

/** Children's pages link the "Learners Kids" home-screen app (Stage 41). */
export const metadata: Metadata = {
  applicationName: "Learners Kids",
  manifest: "/kids/app.webmanifest",
};

export default function KidsLayout({ children }: { children: ReactNode }) {
  return children;
}
