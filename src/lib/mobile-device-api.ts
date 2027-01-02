import { z } from "zod";
import { getLearnerDb } from "@/db/learner-db";
import { getConfig } from "@/lib/config";
import { childrenForDevice, childLogin, endLearnerSession } from "@/lib/family-device";
import { redeemLinkCode } from "@/lib/phone-link";
import { mobileBearer, mobileJson } from "@/lib/mobile-api";

const Link = z.object({ code: z.string().max(40) }).strict();
const Login = z.object({ childId: z.uuid(), pin: z.string().regex(/^\d{4}$/) }).strict();

/** A small JSON body (at most 2 KB), or null. Shared by every mobile route that reads one. */
export async function mobileBody(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json")
    return null;
  // Bound the actual stream, not just the optional Content-Length header.
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 2048) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
const unauthorized = () => mobileJson({ error: "unauthorized" }, 401);
const invalid = () => mobileJson({ error: "invalid_request" }, 400);

export async function linkMobileDevice(request: Request) {
  const input = Link.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const result = await redeemLinkCode(getLearnerDb(), input.data.code);
  if (!result.ok) return mobileJson({ error: result.reason }, result.reason === "busy" ? 429 : 400);
  return mobileJson({ deviceToken: result.token });
}

export async function mobileDeviceChildren(request: Request) {
  const token = mobileBearer(request.headers.get("authorization"));
  if (!token) return unauthorized();
  const children = await childrenForDevice(getLearnerDb(), token);
  if (!children) return unauthorized();
  // The same switch as in the profile reply, so the picker and PIN already have the one look.
  return mobileJson({
    children,
    ...(getConfig().intelligentHome && { studyInCalendar: true }),
  });
}

export async function mobileChildLogin(request: Request) {
  const token = mobileBearer(request.headers.get("authorization"));
  if (!token) return unauthorized();
  const input = Login.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const result = await childLogin(getLearnerDb(), token, input.data.childId, input.data.pin);
  if (result.ok)
    return mobileJson({
      sessionToken: result.sessionToken,
      expiresAt: result.expiresAt.toISOString(),
    });
  if (result.reason === "locked")
    return mobileJson(
      {
        error: result.reason,
        until: result.until.toISOString(),
        // For the words on the screen: the phone's own clock may be wrong.
        waitMinutes: result.minutes,
      },
      429,
    );
  if (result.reason === "wrong_pin")
    return mobileJson({ error: result.reason, triesLeft: result.triesLeft }, 401);
  return mobileJson({ error: result.reason }, result.reason === "device_busy" ? 429 : 401);
}

export async function mobileChildLogout(request: Request) {
  const token = mobileBearer(request.headers.get("authorization"));
  if (!token) return unauthorized();
  await endLearnerSession(getLearnerDb(), token);
  return mobileJson({ ok: true });
}
