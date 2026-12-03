import type { ReactNode } from "react";

/** Child screens: big text, big buttons, little reading. */
export function KidsPage({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-6 p-6 text-center">
      {children}
    </main>
  );
}
