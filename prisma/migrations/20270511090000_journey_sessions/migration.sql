-- I3 (founder approval of 10 December 2026: child screens for the shared teaching engine).
-- A teaching-journey sitting is its own kind of session, so its answers never count as check-up
-- evidence or feed the existing next-steps loop (every reader lists the kinds it wants).
-- Adds a value only; nothing is removed or changed.
ALTER TYPE "app"."SessionKind" ADD VALUE 'journey';
