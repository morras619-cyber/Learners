/**
 * For tests only: renders a child page the way a browser first receives it. The pages wrap one
 * async part in <Suspense>; that part is awaited here and turned into plain HTML.
 */
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const router = {
  back() {},
  forward() {},
  refresh() {},
  push() {},
  replace() {},
  prefetch() {},
} as never;

export async function renderPage(page: ReactNode): Promise<string> {
  const part = (page as ReactElement<{ children: ReactElement }>).props.children;
  const Part = part.type as (props: unknown) => Promise<ReactNode>;
  const content = await Part(part.props);
  return renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router }, content));
}
