import type { Metadata } from "next";
import { Suspense } from "react";
import { Alert, Page } from "@/components/ui";
import { getConfig } from "@/lib/config";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in - Wraggies" };

const NOTICES: Record<string, string> = {
  verify_error: "That confirmation link has expired or was already used. Log in to get a new one.",
  withdrawn: "Your consent has been withdrawn and you have been logged out.",
  logged_out: "You have been logged out.",
  password_reset: "Your new password is saved. Please log in with it.",
  account_deleted: "Your account and your children's data have been deleted.",
};

/** Where the parent was when the app refused the address. Only these; never a free address. */
const PAGES: Record<string, { path: string; text: string }> = {
  signup: {
    path: "/signup",
    text: "You cannot sign up at this address, and nothing was saved. Please sign up here:",
  },
  forgot: {
    path: "/forgot-password",
    text: "You cannot ask for a new password at this address. Please ask for it here:",
  },
};
const LOGIN = {
  path: "/login",
  text: "You cannot log in at this address. Your password was not checked. Please log in here:",
};

type Search = Promise<{ notice?: string; from?: string }>;

async function Notice({ searchParams }: { searchParams: Search }) {
  const { notice, from } = await searchParams;
  if (notice === "other_address") {
    const { path, text } = PAGES[from ?? ""] ?? LOGIN;
    const url = `${getConfig().appUrl}${path}`;
    return (
      <Alert kind="error">
        {text}{" "}
        <a href={url} className="break-all underline">
          {url}
        </a>
      </Alert>
    );
  }
  const text = notice ? NOTICES[notice] : undefined;
  return text ? <Alert kind="info">{text}</Alert> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Page title="Parent log in">
      <Suspense fallback={null}>
        <Notice searchParams={searchParams as Search} />
      </Suspense>
      <LoginForm />
    </Page>
  );
}
