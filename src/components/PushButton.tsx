"use client";

/**
 * "Get notifications on this phone" (Stage 47). Asks the phone for permission, registers our
 * own service worker (/sw.js) and sends the phone's delivery address to our server. Nothing is
 * loaded from other sites.
 */
import { useEffect, useState } from "react";

type Labels = {
  turnOn: string;
  turnOff: string;
  on: string;
  blocked: string;
  unsupported: string;
  iphone: string;
};

/** The public key arrives as base64url; the browser wants bytes. */
function keyBytes(base64url: string) {
  const pad = "=".repeat((4 - (base64url.length % 4)) % 4);
  const raw = atob((base64url + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function PushButton({
  publicKey,
  save,
  remove,
  labels,
  className,
}: {
  publicKey: string;
  save: (subscription: unknown) => Promise<boolean>;
  remove?: (endpoint: string) => Promise<void>;
  labels: Labels;
  className: string;
}) {
  const [state, setState] = useState<"loading" | "off" | "on" | "blocked" | "unsupported">(
    "loading",
  );
  useEffect(() => {
    // Worked out after the first paint (the phone's answer arrives in a callback).
    const check = async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported";
      if (Notification.permission === "denied") return "blocked";
      const reg = await navigator.serviceWorker.getRegistration("/");
      return (await reg?.pushManager.getSubscription()) ? "on" : "off";
    };
    check()
      .catch(() => "off" as const)
      .then(setState);
  }, []);

  async function turnOn() {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setState(permission === "denied" ? "blocked" : "off");
      return;
    }
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(publicKey),
      }));
    setState((await save(sub.toJSON())) ? "on" : "off");
  }

  async function turnOff() {
    const reg = await navigator.serviceWorker.getRegistration("/");
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await remove?.(sub.endpoint);
      await sub.unsubscribe();
    }
    setState("off");
  }

  if (state === "loading") return null;
  if (state === "unsupported") {
    return (
      <p className="text-base">
        {labels.unsupported} {labels.iphone}
      </p>
    );
  }
  if (state === "blocked") return <p className="text-base">{labels.blocked}</p>;
  if (state === "on") {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-base font-semibold">{labels.on}</p>
        {remove && (
          <button type="button" onClick={turnOff} className={className}>
            {labels.turnOff}
          </button>
        )}
      </div>
    );
  }
  return (
    <button type="button" onClick={turnOn} className={className}>
      {labels.turnOn}
    </button>
  );
}
