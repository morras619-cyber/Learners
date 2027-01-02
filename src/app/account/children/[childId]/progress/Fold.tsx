import type { ReactNode } from "react";

/** Something longer that a parent opens only when they want it (LE8.41). */
export function Fold({
  title,
  children,
  testId,
  open,
  boxed = false,
}: {
  title: ReactNode;
  children: ReactNode;
  testId?: string;
  open?: boolean;
  boxed?: boolean;
}) {
  return (
    <details
      id={testId}
      data-testid={testId}
      open={open}
      className={`group ${boxed ? "rounded-lg border border-zinc-300 bg-white px-3" : "text-zinc-700"}`}
    >
      <summary
        className={`flex min-h-12 cursor-pointer items-center gap-2 py-2 text-base ${boxed ? "font-semibold" : ""}`}
      >
        <span className={`min-w-0 flex-1 ${boxed ? "" : "underline"}`}>{title}</span>
        <span
          aria-hidden="true"
          className="text-zinc-600 group-open:rotate-180 motion-safe:transition-transform"
        >
          ▾
        </span>
      </summary>
      <div className="flex flex-col gap-2 pb-3 text-base">{children}</div>
    </details>
  );
}
