/** The PIN page's own check: something that cannot be a PIN never uses up one of the child's tries. */
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/db/client", () => ({ getDb: () => ({}) }));
vi.mock("@/db/learner-db", () => ({ getLearnerDb: () => ({}) }));
vi.mock("@/lib/child-session", () => ({ getDeviceToken: async () => "device" }));
vi.mock("@/lib/family-device", () => ({ childLogin: vi.fn(), endLearnerSession: vi.fn() }));

import { revalidatePath } from "next/cache";
import { childLogin } from "@/lib/family-device";
import { pinLoginAction } from "./actions";

const send = (pin?: string) => {
  const form = new FormData();
  if (pin !== undefined) form.set("pin", pin);
  return pinLoginAction("child", undefined, form);
};
beforeEach(() => void vi.mocked(childLogin).mockReset());

it.each([undefined, "", "12", "12345", "12a4", " 1234"])(
  "%j does not use up a try",
  async (pin) => {
    expect(await send(pin)).toEqual({ message: "pinWrong" });
    expect(childLogin).not.toHaveBeenCalled();
  },
);

it("four numbers are checked", async () => {
  vi.mocked(childLogin).mockResolvedValue({ ok: false, reason: "wrong_pin", triesLeft: 4 });
  expect(await send("1234")).toEqual({ message: "pinWrong" });
  expect(childLogin).toHaveBeenCalledWith({}, "device", "child", "1234");
});

it("before the last try the child is told; once closed, the page itself says for how long", async () => {
  vi.mocked(childLogin).mockResolvedValue({ ok: false, reason: "wrong_pin", triesLeft: 1 });
  expect(await send("1234")).toEqual({ message: "lastTry" });
  expect(revalidatePath).not.toHaveBeenCalled();
  vi.mocked(childLogin).mockResolvedValue({
    ok: false,
    reason: "locked",
    until: new Date(),
    minutes: 15,
  });
  expect(await send("1234")).toEqual({});
  expect(revalidatePath).toHaveBeenCalledWith("/kids/child");
});
