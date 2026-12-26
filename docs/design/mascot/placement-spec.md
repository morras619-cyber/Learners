# Lion mascot: where it goes (placement spec)

Founder decision, 11 December 2026: the lion in `lion-original.png` replaces the teal code-drawn
`Mascot` as the logo, the grown-up mascot and the guide in the speech bubble. Children still
choose their own buddy from the 12 animals. Spec only; no code yet.

## 1. Where the lion appears

Files go in `public/mascot/`: WebP, see-through background, at most 30 KB each. The browser keeps
them after the first visit, so the set costs about 26 KB once.

| Place                                 | Component                            | Crop               | Shown at                       | File                                      |
| ------------------------------------- | ------------------------------------ | ------------------ | ------------------------------ | ----------------------------------------- |
| Logo (teal band, kids home, PIN page) | `LogoMark` in `icons.tsx`            | Head               | 36 px, on a small cream circle | `lion-head-192.webp` (~10 KB)             |
| Guide in the speech bubble            | `HelperBubble` in `ui.tsx`           | Head and shoulders | 80 px                          | same                                      |
| Guide in "Show me how"                | `Tutor.tsx`                          | Head and shoulders | 64 px                          | same                                      |
| "Who is learning?"                    | `Welcome` in `src/app/kids/page.tsx` | Full body          | 128 px                         | `lion-full-256.webp` (~16 KB)             |
| Parents' front page                   | `src/app/page.tsx`                   | Full body          | 160 px, above the heading      | `lion-full-384.webp`, quality 70 (~25 KB) |

The head file is re-cropped from the original as a **square**, with some mane margin all round
and **no thumb** (the test crop cuts the mane and shows part of the thumb).

Practice, missions and tests keep the child's own buddy as the speaker, as today.

**App icons and favicon** (head on deep teal `#105B56`):

- `icon-192.png` and `icon-512.png` in both manifests (`src/app/manifest.ts`,
  `src/app/kids/app.webmanifest/route.ts`), listed as `any` and as `maskable`. The head sits
  inside the middle 80% circle (Android may cut the rest): draw it about 60% of the width.
- `apple-touch-icon.png`, 180 px, same layout.
- `favicon.ico` at 32 and 48 px, head only, as large as fits.
- Icons load once, on "add to home screen". If the 512 px file cannot get under 30 KB, ask the
  founder rather than blur it.
- Open for the founder: the parents' manifest still uses blue `#1d4ed8` and the old "L" icon.

## 2. When the child's buddy is also the lion

"Show me how" shows the guide in the bubble **and** the buddy beside the step counter, so a
lion-buddy child would see two lions.

**Recommendation: one lion per screen; the glasses and hoodie belong to the guide.**

- The buddy lion's code drawing is matched to the mascot's colours and face (golden fur, orange
  mane), but wears the **child's own** dress-up, not the glasses and hoodie. "My lion" and "the
  guide" stay distinct.
- In "Show me how", when the buddy is the lion, the small buddy beside the step counter is left
  out. The guide is the only lion.
- Elsewhere nothing changes: the guide or the buddy speaks, never both.

## 3. Accessibility

- **Alt text:** the mascot is always decoration; the bubble's words and the word "Learners" carry
  the meaning. Use `alt=""` and `aria-hidden`. Only an icon shown without the word "Learners"
  gets `alt="Learners"`.
- **No text inside the picture.** The hoodie badge is a book with no letters; keep it so.
- **Reduced motion:** the lion is a still picture. If it later moves, add it to the existing
  `prefers-reduced-motion` rule in `globals.css`.
- **Contrast:** bubble text stays navy `#1b2540` on white (well above 4.5:1). The bubble never
  sits on the lion's orange; he keeps his own soft circle behind him.
- **Right mood:** a thumbs-up right after a wrong answer could read as "that was right". The
  thumb-free head crop avoids this until a gentle expression exists.

## 4. Extra artwork that would help later (founder requests only)

Separate see-through files in the same style:

1. **Thinking** (paw on chin): "Show me how" and check-up questions.
2. **Gentle "let's try another way"** (soft smile, open paw): after a mistake.
3. **Cheering** (both arms up): finished lesson or mission.
4. **Pointing at the picture**: teaching steps.
5. A simple head for icons that still reads at 32 px.
