import type { ComponentProps, ReactNode } from "react";

export function Page({
  title,
  lang,
  wide = false,
  children,
}: {
  title: ReactNode;
  /** Only where the page is not in the site's default language (screen readers). */
  lang?: string;
  /** For a dashboard: boxes side by side on a computer, one below the other on a phone. */
  /** "content": only when something in the page asks for it (data-wide). */
  wide?: boolean | "content";
  children: ReactNode;
}) {
  const narrow = "max-w-md gap-6 p-6";
  const size =
    wide === true
      ? "max-w-5xl gap-4 p-4 sm:p-6"
      : wide
        ? `${narrow} has-data-wide:max-w-5xl has-data-wide:gap-4 has-data-wide:p-4 has-data-wide:sm:p-6`
        : narrow;
  return (
    <main lang={lang} className={`mx-auto flex w-full flex-1 flex-col ${size}`}>
      <h1 className="text-3xl font-bold">{title}</h1>
      {children}
    </main>
  );
}

export function Field({
  label,
  id,
  hint,
  ...input
}: { label: string; id: string; hint?: string } & ComponentProps<"input">) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-base font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className="min-h-12 rounded-lg border-2 border-zinc-400 px-3 text-base focus:border-blue-700 focus:outline-none"
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...input}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-zinc-600">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Button({ children, ...props }: ComponentProps<"button">) {
  return (
    <button
      className="min-h-12 rounded-lg bg-blue-700 px-4 text-lg font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, ...props }: ComponentProps<"button">) {
  return (
    <button
      className="min-h-12 rounded-lg border-2 border-zinc-400 px-4 text-base font-semibold hover:bg-zinc-100"
      {...props}
    >
      {children}
    </button>
  );
}

export function Alert({ kind, children }: { kind: "error" | "info"; children: ReactNode }) {
  const style =
    kind === "error"
      ? "border-red-700 bg-red-50 text-red-900"
      : "border-blue-700 bg-blue-50 text-blue-950";
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-lg border-2 p-3 ${style}`}
    >
      {children}
    </div>
  );
}

export function DraftLegalBanner() {
  return (
    <div
      role="note"
      className="rounded-lg border-2 border-amber-600 bg-amber-100 p-3 font-semibold text-amber-950"
    >
      <p>Draft – awaiting legal review</p>
      <p className="text-sm font-normal">
        This text has not yet been checked by a POPIA-experienced lawyer. It describes what the app
        does today; parts marked &quot;To be completed&quot; are not written yet.
      </p>
    </div>
  );
}

/** A part of a legal draft that is not written yet (e.g. prices, the company's details). */
export function ToComplete({ children }: { children: ReactNode }) {
  return (
    <span className="rounded bg-amber-100 px-1 font-semibold text-amber-950">
      [To be completed: {children}]
    </span>
  );
}

/** A numbered section of a legal page. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
