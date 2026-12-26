"use server";

import QRCode from "qrcode";
import { getDb } from "@/db/client";
import { getConfig } from "@/lib/config";
import { createLinkCode, formatLinkCode } from "@/lib/phone-link";
import { requireParent } from "@/lib/session";

export type LinkCodeState =
  | { error?: string; code?: undefined }
  | { error?: undefined; code: string; qrSvg: string; expiresAt: string }
  | undefined;

/** Makes a one-time code for the children ticked (only the parent's own; checked again). */
export async function createLinkCodeAction(
  _prev: LinkCodeState,
  form: FormData,
): Promise<LinkCodeState> {
  const parent = await requireParent();
  const ids = form.getAll("childId").filter((v): v is string => typeof v === "string");
  const made = await createLinkCode(getDb(), parent.userId, ids);
  if (!made.ok) {
    return {
      error:
        made.reason === "too_many"
          ? "You have made many codes in the last hour. Please try again later."
          : "Please tick at least one child.",
    };
  }
  const code = formatLinkCode(made.code);
  const url = `${getConfig().appUrl}/kids/link?code=${code}`;
  // Drawn here on our own server; no outside service sees the code.
  const qrSvg = await QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M" });
  return { code, qrSvg, expiresAt: made.expiresAt.toISOString() };
}
