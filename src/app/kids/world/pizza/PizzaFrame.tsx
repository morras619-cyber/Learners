"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { pizzaAction, practiseAfterGameAction } from "./actions";

const OPS = new Set(["start", "view", "answer", "help", "served", "check", "skin"]);
const KEYS = new Set(["op", "gameId", "slot", "choiceId", "value", "skin"]);
const UUID = /^[0-9a-f-]{36}$/i;

/**
 * The game runs in a locked frame (scripts only, no same-origin access, no network of its own).
 * It sends small messages; this page checks each one and asks the server, which keeps the
 * orders, the marking and the stars. Same rules as the phone's bridge (mobile/pizzaBridge.cjs).
 */
export function PizzaFrame({
  html,
  topicId,
  title,
}: {
  html: string;
  topicId: string | null;
  title: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();
  useEffect(() => {
    async function onMessage(event: MessageEvent) {
      const win = frame.current?.contentWindow;
      if (
        !win ||
        event.source !== win ||
        typeof event.data !== "string" ||
        event.data.length > 2000
      )
        return;
      let data: unknown;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) return;
      const m = data as Record<string, unknown>;
      if (m.type === "pizza-open") {
        if (m.kind === "check" && typeof m.sessionId === "string" && UUID.test(m.sessionId))
          router.push(`/kids/practice/${m.sessionId}`);
        if (m.kind === "practice" && typeof m.topicId === "string" && UUID.test(m.topicId)) {
          const topic = m.topicId;
          startTransition(() => practiseAfterGameAction(topic));
        }
        return;
      }
      const call = m.call as Record<string, unknown> | undefined;
      if (m.type !== "pizza" || !Number.isInteger(m.id) || (m.id as number) < 1) return;
      if (!call || typeof call !== "object" || !OPS.has(call.op as string)) return;
      if (Object.keys(call).some((k) => !KEYS.has(k))) return;
      const body = call.op === "start" ? { op: "start", ...(topicId ? { topicId } : {}) } : call;
      let reply: { status: number; body: unknown };
      try {
        reply = await pizzaAction(body);
      } catch {
        reply = { status: 0, body: {} };
      }
      // The frame has no origin of its own (sandboxed), so "*" is the only target that reaches it.
      win.postMessage(JSON.stringify({ type: "pizza-reply", id: m.id, ...reply }), "*");
    }
    window.addEventListener("message", onMessage);
    // The game opens only once this page listens. Written into the page by the server, it could ask
    // for its first order too early on a slow phone: nobody answered, and the shop stayed empty.
    const el = frame.current;
    if (el && el.srcdoc !== html) el.srcdoc = html;
    return () => window.removeEventListener("message", onMessage);
  }, [router, topicId, html]);
  return (
    <iframe
      ref={frame}
      title={title}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      className="h-[calc(100dvh-9rem)] min-h-[560px] w-full rounded-2xl border-0 bg-[#FFF7E6]"
    />
  );
}
