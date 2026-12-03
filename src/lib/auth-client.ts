"use client";
// Browser side of the login library. Talks only to our own /api/auth routes.
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();
