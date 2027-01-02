import { describe, expect, it, vi, beforeEach } from "vitest";
vi.mock("@/lib/config", () => ({ getConfig: vi.fn() }));
vi.mock("@/db/client", () => ({ getDb: vi.fn() }));
vi.mock("@/db/learner-db", () => ({ getLearnerDb: vi.fn() }));
vi.mock("@/lib/family-device", () => ({
  childrenForDevice: vi.fn(),
  childLogin: vi.fn(),
  endLearnerSession: vi.fn(),
  findLearnerSession: vi.fn(),
}));
vi.mock("@/lib/phone-link", () => ({ redeemLinkCode: vi.fn() }));
import { getConfig } from "@/lib/config";
import { childLogin, childrenForDevice } from "@/lib/family-device";
import { redeemLinkCode } from "@/lib/phone-link";
import {
  linkMobileDevice,
  mobileDeviceChildren,
  mobileChildLogin,
  mobileChildLogout,
} from "./mobile-device-api";
const token = "a".repeat(43);
const childId = "123e4567-e89b-42d3-a456-426614174000";
const req = (data?: unknown, auth = true) =>
  new Request("https://example.test", {
    method: data === undefined ? "GET" : "POST",
    headers: {
      "content-type": "application/json",
      ...(auth ? { authorization: "Bearer " + token } : {}),
    },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getConfig).mockReturnValue({ isProduction: false } as ReturnType<typeof getConfig>);
});
describe("mobile device boundary", () => {
  it("applies the same checks in production as everywhere else (one application)", async () => {
    // Founder directive, 22 December 2026: no production-only 404; credentials are still required.
    vi.mocked(getConfig).mockReturnValue({ isProduction: true } as ReturnType<typeof getConfig>);
    for (const handler of [mobileDeviceChildren, mobileChildLogin, mobileChildLogout])
      expect((await handler(req(undefined, false))).status).toBe(401);
    expect((await linkMobileDevice(req({ code: "a".repeat(3000) }, false))).status).toBe(400);
    expect(redeemLinkCode).not.toHaveBeenCalled();
    expect(childLogin).not.toHaveBeenCalled();
  });
  it("delegates link redemption to existing service", async () => {
    vi.mocked(redeemLinkCode).mockResolvedValue({ ok: true, token, deviceId: "device" });
    const response = await linkMobileDevice(req({ code: "ABCDE-FGHJK" }, false));
    expect(await response.json()).toEqual({ deviceToken: token });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it("rejects oversized and invalid inputs", async () => {
    expect((await linkMobileDevice(req({ code: "a".repeat(3000) }))).status).toBe(400);
    expect((await mobileChildLogin(req({ childId, pin: "123" }))).status).toBe(400);
    expect(childLogin).not.toHaveBeenCalled();
    expect(redeemLinkCode).not.toHaveBeenCalled();
  });
  it("requires a device credential and rejects revoked devices", async () => {
    expect((await mobileDeviceChildren(req(undefined, false))).status).toBe(401);
    vi.mocked(childrenForDevice).mockResolvedValue(null);
    expect((await mobileDeviceChildren(req())).status).toBe(401);
  });
  it("tells the phone about the intelligent home with the children, and only while it is on", async () => {
    const child = { id: childId, nickname: "Neo", avatarKey: "penguin" };
    vi.mocked(childrenForDevice).mockResolvedValue([child] as never);
    expect(await (await mobileDeviceChildren(req())).json()).toEqual({ children: [child] });
    vi.mocked(getConfig).mockReturnValue({ intelligentHome: true } as ReturnType<typeof getConfig>);
    expect(await (await mobileDeviceChildren(req())).json()).toEqual({
      children: [child],
      studyInCalendar: true,
    });
  });
  it("preserves PIN lockout", async () => {
    vi.mocked(childLogin).mockResolvedValue({
      ok: false,
      reason: "locked",
      until: new Date("2026-12-12T12:00:00Z"),
      minutes: 60,
    });
    const response = await mobileChildLogin(req({ childId, pin: "1234" }));
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({
      error: "locked",
      until: "2026-12-12T12:00:00.000Z",
      waitMinutes: 60,
    });
  });
});
