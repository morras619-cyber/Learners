"use client";
// Browser side of the login library. Talks only to our own /api/auth routes.
import { twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // The login form handles the "enter your code" step itself (no automatic redirect).
  plugins: [twoFactorClient()],
});
