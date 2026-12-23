import css from "./KidsPage.module.css";
import type { ReactNode } from "react";
import { KidsBackground } from "@/components/kids/ui";

/** Child screens: big text, big buttons, little reading, on a warm cream page. */
export function KidsPage({ children, compact }: { children: ReactNode; compact?: boolean }) {
  return (
    <KidsBackground>
      <main
        className={`${css.page} mx-auto flex w-full min-w-0 flex-1 flex-col items-center text-center text-zinc-900 ${
          compact ? "gap-3 p-4" : "gap-6 p-6"
        }`}
      >
        {children}
      </main>
    </KidsBackground>
  );
}
