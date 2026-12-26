import { readFile, stat } from "node:fs/promises";
import path from "node:path";

/**
 * The prepared game (scripts/prepare-pizza-preview.py). In the repository it holds no game. The
 * path is written out at each read, so the build can see exactly which file is needed.
 */
const SMALLEST_GAME = 1000;

/** The game, or null when this build has none. Read only when its page is opened (it is large). */
export async function pizzaGameHtml() {
  try {
    const file = path.join(process.cwd(), "mobile", "pizzaShopPreviewPayload.json");
    const { html } = JSON.parse(await readFile(file, "utf8")) as { html: unknown };
    return typeof html === "string" && html.length > SMALLEST_GAME ? html : null;
  } catch {
    return null;
  }
}

/** Is there a game to open? Looks at the file's size only, so the home stays quick. */
export async function pizzaGameReady() {
  try {
    const file = path.join(process.cwd(), "mobile", "pizzaShopPreviewPayload.json");
    return (await stat(file)).size > SMALLEST_GAME;
  } catch {
    return false;
  }
}
