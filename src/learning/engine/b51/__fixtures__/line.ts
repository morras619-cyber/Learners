/**
 * Runs an existing slice suite on the consolidated line as well (issue #51, WP05): the same tests,
 * unchanged, with B51_JOINED on wherever the suite itself has B51_SLICE1 on. Its "switch off"
 * controls stay off. The companion files are named *.joined.db.test.ts. The switch itself is
 * tested in joined-app.db.test.ts and config.b51.test.ts.
 */
import { getConfig } from "@/lib/config";

/** For `vi.mock("@/lib/config", joinedConfig)`. */
export async function joinedConfig(original: <T>() => Promise<T>) {
  const real = await original<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => {
      const c = real.getConfig();
      return c.b51Slice1 ? { ...c, b51Joined: true } : c;
    },
  };
}

/** The rules a new journey of the running suite must have. */
export const lineVersion = () => (getConfig().b51Joined ? "v4.3-b51-joined" : "v4.3-b51");
