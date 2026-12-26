import Link from "next/link";

const linkButton =
  "flex min-h-12 items-center justify-center rounded-lg px-4 text-lg font-semibold";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      {/* The Wraggies lion (founder, 11 December 2026); decorative, the heading names the app. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascot/lion-full-384.webp"
        alt=""
        width={384}
        height={356}
        aria-hidden
        className="h-auto w-40"
        data-testid="mascot"
      />
      <h1 className="text-brand-teal text-4xl font-bold">Wraggies</h1>
      {/* The brand line (founder, 23 December 2026): Afrikaans in both languages, never translated. */}
      <p lang="af" className="text-brand-teal -mt-4 text-xl font-semibold">
        Nou verstaan ek!
      </p>
      <p className="text-lg">
        CAPS-aligned practice for Grades 1-7. This is an early build: practice is not available yet.
      </p>
      <div className="flex w-full flex-col gap-3">
        <Link href="/signup" className={`${linkButton} bg-blue-700 text-white`}>
          Parent sign up
        </Link>
        <Link href="/login" className={`${linkButton} border-2 border-zinc-400`}>
          Parent log in
        </Link>
        <Link href="/kids" className={`${linkButton} border-2 border-zinc-400`}>
          Children: start here
        </Link>
      </div>
      <p className="text-sm">
        <Link href="/privacy" className="underline">
          Privacy Notice
        </Link>{" "}
        ·{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>
      </p>
    </main>
  );
}
