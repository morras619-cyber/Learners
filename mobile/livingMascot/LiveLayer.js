// A1: native apps (iOS and Android) do not have the browser Canvas that Astra's A1.12 rigs are
// written for, so they show the approved still poses until a native renderer is chosen and
// approved (see docs/design/living-mascot-integration.md). Same props as LiveLayer.web.js.
export default function LiveLayer() {
  return null;
}
