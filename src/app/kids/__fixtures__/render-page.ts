/**
 * For tests only: renders a child page the way a browser first receives it. The pages wrap one
 * async part in <Suspense>; that part is awaited here and turned into plain HTML.
 */
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { renderToReadableStream } from "react-dom/server.edge";
import { ChosenNow } from "@/components/parent/ChosenNow";

const router = {
  back() {},
  forward() {},
  refresh() {},
  push() {},
  replace() {},
  prefetch() {},
} as never;

/** The page inside <ChosenNow>, as it is chosen when somebody asks for it; any other page as it is. */
export function asked(page: ReactNode): ReactElement<{ children: ReactElement }> {
  const e = page as ReactElement<{ children: ReactElement; page: () => ReactNode }>;
  return e.type === ChosenNow ? asked(e.props.page()) : e;
}

export async function renderPage(page: ReactNode): Promise<string> {
  const part = (page as ReactElement<{ children: ReactElement }>).props.children;
  const Part = part.type as (props: unknown) => Promise<ReactNode>;
  const content = await Part(part.props);
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router }, content));
}

/** The same for a page that has more parts that wait for the database inside it. */
export async function renderWholePage(page: ReactNode): Promise<string> {
  const part = (page as ReactElement<{ children: ReactElement }>).props.children;
  const Part = part.type as (props: unknown) => Promise<ReactNode>;
  const content = await Part(part.props);
  const stream = await renderToReadableStream(
    createElement(AppRouterContext.Provider, { value: router }, content),
  );
  await stream.allReady;
  return new Response(stream).text();
}
