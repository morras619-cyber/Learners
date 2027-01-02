import { getConfig } from "@/lib/config";
import mint from "./mint.module.css";

/**
 * The "Never gave up" sticker (Stage 49b): a cosmetic reward for persistence. Drawn here (no
 * pictures from other sites). Shown on the child's end screen only; never to other children.
 */
export function NeverGaveUpSticker({
  name,
  earned,
  why,
  count,
}: {
  name: string;
  earned: string;
  why: string;
  count: string;
}) {
  const sketch = getConfig().intelligentHome;
  return (
    <div
      role="status"
      className={`flex w-full items-center gap-4 px-4 py-3 text-left ${sketch ? mint.tip : "rounded-3xl bg-[#fff1d6]"}`}
    >
      <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#ffffff" stroke="#f4a62a" strokeWidth="4" />
        {/* A mountain with a flag on top: you kept climbing. */}
        <path d="M10 48 L26 24 L34 34 L40 26 L54 48 Z" fill="#1d7f86" />
        <path d="M40 26 L40 12" stroke="#1b2540" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M40 12 L50 15 L40 18 Z" fill="#e8553d" />
      </svg>
      <div className="flex flex-col">
        <span className={`text-base font-bold ${sketch ? "" : "text-zinc-600"}`}>{earned}</span>
        <span className={`text-2xl font-black ${sketch ? "" : "text-[#1b2540]"}`}>{name}</span>
        <span className={`text-lg font-semibold ${sketch ? "" : "text-zinc-700"}`}>{why}</span>
        <span className={`text-base ${sketch ? "" : "text-zinc-600"}`}>{count}</span>
      </div>
    </div>
  );
}
