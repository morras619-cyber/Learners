import type { ComponentProps, ReactNode } from "react";

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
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
      Draft - needs review by a POPIA-experienced lawyer before launch.
    </div>
  );
}
