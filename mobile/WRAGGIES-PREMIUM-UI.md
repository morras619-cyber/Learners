# Wraggies premium mobile UI — dashboard pilot

Visual reference: mockup shared 15 December 2026. Brand name Wraggies (no exclamation mark), tagline Nou verstaan ek!, Nunito Sans. Palette remains exactly the approved values in brandTheme.js.

Shared native surfaces in PremiumUI.js: raised gold controls, teal framed panels, wood-textured signs, light raised cards, tile wells and captions, and consistent shadow/pressed states. Dashboard uses the selected animated companion, wooden greeting sign with hanging accents and grade plaque, mission icon and CTA, six individually tappable feature tiles, and a wooden school-calendar summary. Connected and local dashboards share AdventureHome. Header retains navigation and sign-out handlers.

Scope: development branch only. Existing artwork, account flow, mission availability, curriculum, APIs, data storage and reading templates are unchanged. This is a native interpretation, not a screenshot or a pixel-identical reproduction; existing assets and native borders/shadows approximate the reference. Custom rendered wood/rope/frame art and mascot redesign are separate work requiring visual approval. Narrow layouts and enlarged text retain the responsive fallback. No production rollout. Device approval required before propagating the new surfaces to other screens.

## Artwork rendering repair

The five source PNGs have been recovered byte-for-byte from the uploaded artwork bundle and are now static Metro assets under assets/premium. Do not use base64 data URIs or intrinsic image dimensions for these UI surfaces. Measure the content-bearing parent and size decorative layers explicitly; keep readable native surfaces until onLoad succeeds and restore them onError. Account access retains native buttons pending device verification. Automated tests cover exact hashes and source contracts, not actual iPhone rendering. Visual sign-off remains required.

## Dashboard alignment pass

The hanging board is top-aligned with the teal header; dashboard top padding is removed. Compact/large-text layouts place the board first. The connected dashboard CTA uses the source artwork ratio (760:205), max width 220, and contain mode; large text and narrow widths keep a native control. The six tile illustrations and captions use normalized slots measured from the existing frame, with cover cropping inside the recess and a flexible native card fallback for enlarged fonts. The mission thumbnail is clipped and remains inside the frame. Existing asset bytes and navigation are unchanged. The separate calendar and plaque artwork is still pending; device visual approval is required.

## Tile rendering regression recovery

The slot-positioning experiment caused all six tiles to disappear on the connected iPhone preview. Restore the exact DashboardTile implementation and tile-specific styles from a92d662 (confirmed visible in the founder's 23:33 screenshot). Keep the corrected top-anchored sign and proportional mission CTA from 2c6e878. Do not reactivate measurement-dependent tile child positioning before a separate device-rendered validation. The original illustration alignment issue is intentionally still open. No asset, navigation, curriculum or account changes.

## Focused dashboard composition correction

Founder screenshot at 23:43 confirms all six tiles visible but poor mascot grounding, mission plaque encroaching on the wooden rim, and letterboxed illustrations. Reduce mascot height and anchor the bottom to overlap the mission frame slightly while keeping head clearance. Increase mission interior padding. Use numeric tile dimensions calculated before first render; preserve in-flow well and caption, fill the clipped illustration well with cover, and retain flexible native tiles for large text. Do not introduce absolute-positioned tile children or measure children to determine parent size. Preserve all original PNG files, image-loader implementation, account screens, header, board ropes, CTA ratio, calendar, and navigation. Geometry tests are not iPhone visual verification.

## Final small positioning pass

23:52 founder screenshot: tile layout accepted directionally; remaining concerns were floating mascot feet, mission plaque near frame, and a pale line along the mission thumbnail. Lower the unchanged-size mascot by 12 logical points on non-stacked layouts, leaving the breathing animation anchored at the bottom. Increase mission top/bottom/side safe insets and tighten internal gaps to limit overall height change. Crop the thumbnail edge with a centered 70pt image inside its unchanged 64pt clipped window. All feature tile component code and tile styles are byte-identical to the previous version. No asset edits or unrelated changes. Device rendering remains to be checked.

## Calendar artwork integration

Replace the old Upcoming school tests board with the approved text-free calendar asset when available. The app uses a 1100 × 390 transparent WebP with ropes aligned to the two outer columns, 5pt overlap with the tile grid and dynamic bilingual text inside the blank central area. The one-pixel WebP is a bootstrap placeholder only; the previous calendar board is retained until the real graphic is uploaded. Two-column and large-text layouts keep the native board, since their outer tiles cannot support both ropes. The arrow opens the calendar placeholder page, not invented school data. No changes to the approved mascot, mission, feature tiles or other graphic assets. Device sign-off pending.

## Calendar artwork activated

Founder uploaded the approved transparent 1100 × 390 WebP. Remove the legacy Upcoming school tests wooden board in all layouts. Render exactly one My calendar entry; accessible non-three-column or image-error layouts use a cream native calendar entry, not the retired wooden board. Three-column layout retains the previously calculated rope attachment and existing calendar navigation. The school calendar is not connected to data yet. Visual verification remains pending.

## Calendar sizing and stacking polish

Following the founder's 00:23 screenshot, reduce the calendar graphic to 90% of its previous width at its original aspect ratio. Increase rope overlap to 10% of graphic height and place the entire feature grid above the calendar in sibling paint order (grid zIndex 2, calendar zIndex 0). The outer tiles conceal the rope ends, while the remaining ropes connect the board visually. Slightly reduce the calendar-only text sizes. The asset, tile components, other dashboard regions and calendar navigation are unchanged. Geometry and source checks do not constitute iPhone visual approval.

## Founder approval — 16 December 2026

The main menu was explicitly visually approved at commit 88780abfdef436ee37fd4efea69885a5b761e30b. See WRAGGIES-VISUAL-STANDARD.md and wraggies-dashboard-baseline.json for the authoritative approved version and rollout checklist. Prior pending visual sign-off notes are historical. PC1 is the first non-home redesign; all other pages remain pending approval.

## Approved typography — 16 December 2026

Founder approved Fredoka Bold 700 for display headings and Fredoka SemiBold 600 for buttons, navigation and plaques. This supersedes the historical Nunito Sans-only UI rule; Nunito Sans remains the educational text font. See WRAGGIES-VISUAL-STANDARD.md and displayTypography.js. No other dashboard changes.
