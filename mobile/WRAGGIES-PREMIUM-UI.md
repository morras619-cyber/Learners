# Wraggies premium mobile UI — dashboard pilot

Visual reference: mockup shared 15 December 2026. Brand name Wraggies (no exclamation mark), tagline Nou verstaan ek!, Nunito Sans. Palette remains exactly the approved values in brandTheme.js.

Shared native surfaces in PremiumUI.js: raised gold controls, teal framed panels, wood-textured signs, light raised cards, tile wells and captions, and consistent shadow/pressed states. Dashboard uses the selected animated companion, wooden greeting sign with hanging accents and grade plaque, mission icon and CTA, six individually tappable feature tiles, and a wooden school-calendar summary. Connected and local dashboards share AdventureHome. Header retains navigation and sign-out handlers.

Scope: development branch only. Existing artwork, account flow, mission availability, curriculum, APIs, data storage and reading templates are unchanged. This is a native interpretation, not a screenshot or a pixel-identical reproduction; existing assets and native borders/shadows approximate the reference. Custom rendered wood/rope/frame art and mascot redesign are separate work requiring visual approval. Narrow layouts and enlarged text retain the responsive fallback. No production rollout. Device approval required before propagating the new surfaces to other screens.

## Artwork rendering repair

The five source PNGs have been recovered byte-for-byte from the uploaded artwork bundle and are now static Metro assets under assets/premium. Do not use base64 data URIs or intrinsic image dimensions for these UI surfaces. Measure the content-bearing parent and size decorative layers explicitly; keep readable native surfaces until onLoad succeeds and restore them onError. Account access retains native buttons pending device verification. Automated tests cover exact hashes and source contracts, not actual iPhone rendering. Visual sign-off remains required.
