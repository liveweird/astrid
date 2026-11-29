# Astrid Visual Identity

## Confirmed family design requirement

**6 November 2026 — Follow the sibling application pattern.** The user requires Astrid to share the UI style and layout used across Lettuce, Toadie, Covenant, Astrolabe, and Flow, while having its own main color and unique logo. Reuse the family design system and application shell as the starting point. Place learning-specific interactions within that familiar layout; a separate visual identity does not call for an unrelated interface redesign.

Keep the shared typography, spacing, surfaces, controls, navigation conventions, light/dark treatment, and accessibility behavior. Exercise-specific components can introduce new interaction patterns while retaining that visual language.

## Preferred color direction

The user proposed red as the most suitable main color, drawing on the Danish flag. Treat red as the preferred direction; the exact palette and shades have not been selected.

Follow the sibling mechanism: a named `astrid` palette with light/dark shades and dedicated accent tokens. Use restrained red accents for primary actions, active navigation, and focus on the shared neutral surfaces. Select shades through contrast checks for their actual roles rather than copying another brand's shade indices unchanged.

The sibling apps commonly use red for blocking errors. Astrid needs an explicit semantic-color mapping because its proposed brand also uses red. Distinguish primary actions, incorrect answers, destructive actions, and system failures through wording, icons, component treatment, and color where useful. A wrong answer is a learning outcome. The final feedback palette remains open; no alternative error hue has been selected.

## Confirmed logo brief

Astrid must have a unique logo connected to Denmark or a Danish girl representing Astrid. The user explicitly links the character option to Astrid being a female name.

Candidate directions for later exploration:

- A compact Denmark-related symbol, such as an original mark built around a flag-cross motif.
- A stylized Astrid character portrait with a clear Denmark-related cue.
- A combined character and geometric Danish motif, if it remains readable at small sizes.

These are proposals within the user's brief. No particular age, appearance, illustration style, or mascot behavior is implied by the character option. A portrait should carry its Danish connection through an intentional visual cue rather than an assumed appearance.

## Previous logo — 8 November 2026

**User-confirmed:** of three assistant-drawn concepts (A: a girl with a Dannebrog painted on her cheek, on a red disc;
B: a girl drawn only in shades of red, no disc; C: B plus a Dannebrog hair clip), the user chose **B** and asked for it
to be wired in. The Danish connection is carried by the red palette alone; no flag motif appears in the mark.

The asset is a 48×48 vector: dark plaits with tied ends, a fringe, a pale pink face, two eyes, a smile and blush, every
fill a shade of red. `web/public/logo-light.svg` uses deep reds for the hair; `logo-dark.svg` lifts the hair to lighter
reds so it stays visible on the dark shell, with the same face. `favicon.svg` copies the light variant as the fallback
for browsers that ignore `media` on `rel="icon"`; `index.html` serves the two variants by `prefers-color-scheme`, and
`BrandMark` follows the in-app colour scheme, as Flow does. Change the light and dark files together.

## Selected logo — 22 November 2026

The user approved Astrid's new profile portrait with a Danish flag on her cheek. The red and pink fills come from the existing `astrid` palette. The dark-theme version uses brighter hair tones to keep the silhouette visible. The fallback favicon simplifies the eye area and enlarges the flag and its cross for small browser tabs. This replaces the plaited portrait and uses the existing asset paths and theme selection.

Still open under BL-021: a monochrome version, an app-icon (maskable/PNG) treatment if a mobile or installable shell
needs one, and the final palette and feedback semantics (Q18).

## Learner interface refresh — 29 November 2026

The user requested a cleaner interface, better use of the screen and clearer ways to find learning activities. The implementation keeps the approved portrait, Astrid red palette and Inter from the family shell. On wide screens, the course outline and vocabulary study tools use the space beside the main content. Narrow screens keep the order of the page practical for touch and keyboard, with labelled shortcuts to secondary content. The sidebar becomes a compact rail on tablets until the learner chooses a preference and a keyboard-accessible drawer on phones.

Lessons distinguishes a suggested first lesson from saved practice. Review states distinguish the number of ready activities from the pool of eligible lessons. During a saved lesson introduction, the learner can jump to the current activity while keeping the teaching available.

## Proposed asset and validation criteria

Use an original, simple mark compatible with the sibling logos' visual weight and placement. Plan a scalable vector master, favicon/app-icon treatment, light/dark versions where required, and a monochrome version. The mark should remain recognizable in the compact navigation rail and at small icon sizes.

Review typography and shell consistency alongside palette contrast, visible focus, reduced motion, and distinguishable answer/error states. Preserve accessible names and semantic controls when applying the new brand.

Production media remains a later phase. This brief records requirements and exploration work; it does not introduce application code or generate final artwork.

## Local reference evidence

Read-only inspection of `web/src/theme.ts` in the sibling checkouts confirmed custom brand palettes: Lettuce green, Toadie amber/brown, Covenant violet, Astrolabe cyan, and Flow blue. The inspected themes share bundled Inter typography and related Mantine conventions. Flow's `CLAUDE.md` and `web/CLAUDE.md` also describe its distinct logo, shared shell, theme tokens, and accessibility checks.

Sources are the local repositories under `~/Sources/{lettuce,toadie,covenant,astrolabe,flow}`. This was a source/configuration inspection, not a rendered visual comparison or a change to those projects.

Palette and logo questions are tracked as Q18 and Q19 (Q19 resolved by the selected logo above) in [Open questions](open-questions.md); planning is tracked as BL-021 in the [backlog](../../BACKLOG.md).
