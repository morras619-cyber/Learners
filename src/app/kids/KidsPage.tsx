import type { ReactNode } from "react";

/** Child screens: big text, big buttons, little reading. */
export function KidsPage({ children, compact }: { children: ReactNode; compact?: boolean }) {
  return (
    <main
      className={`mx-auto flex w-full max-w-md flex-1 flex-col items-center text-center ${
        compact ? "gap-3 p-4" : "gap-6 p-6"
      }`}
    >
      {children}
    </main>
  );
}
