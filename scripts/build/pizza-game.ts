/**
 * The Pizza Shop on the preview website (CAR1 EXP-01, #41). The game's file in the repository is
 * an empty stand-in, so without this step the page says "The game is not ready here yet." The
 * step unpacks the game from the archive in this repository, whose fingerprint the script checks
 * (scripts/prepare-pizza-preview.py). It changes only this build's own copy.
 *
 * Previews only: what goes to families is a release decision. If the step fails, the build goes
 * on and the page keeps its honest message.
 */
export function prepareGame(
  vercelEnv: string | undefined,
  run: (cmd: string) => void,
): "ready" | "production" | "failed" {
  if (vercelEnv === "production") return "production";
  try {
    run("python3 scripts/prepare-pizza-preview.py");
    return "ready";
  } catch {
    console.warn("The Pizza Shop game could not be prepared; its page will say so.");
    return "failed";
  }
}
