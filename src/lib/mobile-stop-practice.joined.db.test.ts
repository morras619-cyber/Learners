/** mobile-stop-practice.db.test.ts, unchanged, on the consolidated line (see b51/__fixtures__/line.ts). */
import { vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/config", async (original) =>
  (await import("@/learning/engine/b51/__fixtures__/line")).joinedConfig(original),
);

import "./mobile-stop-practice.db.test";
