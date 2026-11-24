---
name: Kirtan Kunwar
description: A portfolio kept as a set of catalogue records, each with a call number in the margin.
colors:
  stamp-violet: "#4a2fb5"
  stamp-wash: "#ebe6fb"
  index-ink: "#17181c"
  quiet-ink: "#4c4f58"
  label-ink: "#6b6e78"
  cool-ground: "#f7f7f9"
  card-white: "#ffffff"
  hairline: "#dcdde3"
  hairline-strong: "#c3c5ce"
typography:
  display:
    fontFamily: "'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6.4vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  lede:
    fontFamily: "'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.1875rem, 2.1vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.45
  headline:
    fontFamily: "'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  title:
    fontFamily: "'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.008em"
  body:
    fontFamily: "'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'kern' 1"
  body-small:
    fontFamily: "'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  call-number:
    fontFamily: "'Atkinson Hyperlegible Mono', ui-monospace, monospace"
    fontSize: "0.9375rem"
    fontWeight: 600
    fontFeature: "'tnum' 1"
  drawer-letter:
    fontFamily: "'Atkinson Hyperlegible Mono', ui-monospace, monospace"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "'Atkinson Hyperlegible Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.02em"
rounded:
  focus: "2px"
  control: "3px"
  desk: "4px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  record-block: "26px 28px"
  drawer-gap: "clamp(48px, 8vw, 80px)"
  gutter: "clamp(20px, 5vw, 56px)"
  rail: "7.5rem"
  measure: "68ch"
  container: "64rem"
components:
  button-primary:
    backgroundColor: "{colors.index-ink}"
    textColor: "{colors.card-white}"
    typography: "{typography.body-small}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
  button-primary-hover:
    backgroundColor: "{colors.stamp-violet}"
    textColor: "{colors.card-white}"
  button-primary-disabled:
    backgroundColor: "{colors.hairline-strong}"
    textColor: "{colors.quiet-ink}"
  button-quiet:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.index-ink}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
  button-quiet-hover:
    backgroundColor: "{colors.stamp-wash}"
    textColor: "{colors.index-ink}"
  chip:
    backgroundColor: "{colors.cool-ground}"
    textColor: "{colors.index-ink}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  chip-hover:
    backgroundColor: "{colors.stamp-wash}"
  input-ask:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.index-ink}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
  call-number:
    textColor: "{colors.stamp-violet}"
    typography: "{typography.call-number}"
    rounded: "{rounded.control}"
    padding: "1px 6px"
  call-number-targeted:
    backgroundColor: "{colors.stamp-violet}"
    textColor: "{colors.card-white}"
  cross-reference:
    textColor: "{colors.stamp-violet}"
  reference-desk:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.desk}"
    padding: "clamp(18px, 3vw, 28px)"
---

# Design System: Kirtan Kunwar

## Overview

**Creative North Star: "The Catalogue Record"**

The site is a library card index, not a résumé. Every piece of work is a record filed in a lettered drawer (G, P, W, E, C, R), and every record carries a call number in a left margin rail (G.1, W.2) that is a real, linkable anchor. Records cite each other with "See also" call numbers, so the page reads as a cross-referenced set a reader can scan and cite, not a pitch.

The material is paper and ink. A cool white ground, near-black ink, hairline rules, and one accent: a violet date-stamp ink reserved for the catalogue's own apparatus (call numbers, drawer letters, the rule under each drawer head, cross-references, focus, and links under the pointer). Density is that of a well-set reference work: generous vertical rhythm between records, tight labelled field blocks inside them. The page opens and closes on the drawer front: a Stamp Violet field ruled with faint lines, where the masthead is a single white index card filed on top (call number K.1, a punched hole at its foot), and the colophon closes the catalogue in the same violet. Motion is filing: the card is filed once on load, call numbers ink in as records arrive, drawer rules are drawn, and the full stamp is reserved for K.1 and a linked record.

The world explicitly refuses the default portfolio hero, the avatar, and the project card grid. Records are ruled rows, not cards.

**Key Characteristics:**
- Lettered drawers, numbered records, call numbers in a margin rail.
- One violet accent used only for catalogue apparatus and interaction, never for running text at rest.
- Hairline rules and dashed field dividers instead of boxes and fills.
- A single reading sans (Atkinson Hyperlegible Next) with its mono sibling reserved for call numbers and field labels.
- Flat everywhere except the two paper objects: the masthead card on the drawer front, and the reference desk slip.
- A Stamp Violet drawer front bookends the page (masthead and colophon), ruled with 1px white lines at 7% every 32px.

## Colors

A near-monochrome cool paper-and-ink palette with one saturated violet stamp ink.

### Primary
- **Stamp Violet** (#4a2fb5): The date-stamp ink. Call numbers, drawer letters, the 2px rule under each drawer head, "See also" cross-references, focus outlines, link and button hover, the loading meter fill, the textarea caret, and the "Kirtan (AI)" speaker label. 8.3:1 on the ground.
- **Stamp Wash** (#ebe6fb): The violet thinned to a tint. Text selection, quiet button and chip hover fills, the textarea focus halo, and the underline colour of cross-references. Never a text colour.

### Neutral
- **Index Ink** (#17181c): All primary text and headings; the primary button fill; the 2px top rule of the colophon.
- **Quiet Ink** (#4c4f58): Secondary text: role line, interests, bylines, field values, desk notes. 7.6:1 on the ground.
- **Label Ink** (#6b6e78): Mono field labels, record kinds, index counts, list dashes, the outbound-link mark, placeholders. 4.8:1 on the ground; the lightest colour allowed to carry text.
- **Cool Ground** (#f7f7f9): The page ground (and `theme-color`). Cool, never cream.
- **Card White** (#ffffff): The masthead band, the colophon band, and the reference desk; text on ink and violet fills.
- **Hairline** (#dcdde3): Record separators, masthead and index rules, meter track border.
- **Hairline Strong** (#c3c5ce): Link underlines at rest, the dashed field-block divider, control borders, the desk border, disabled button fill.

### Named Rules
**The Stamp Ink Rule.** Violet belongs to the catalogue apparatus and to interaction. Call numbers, drawer letters, drawer rules, cross-references, focus and hover take it; prose, headings and links at rest do not.

**The Ink-At-Rest Rule.** Running links stay Index Ink with a Hairline Strong underline (1px, offset 0.22em). They turn violet only under the pointer, so long reading is never speckled with colour.

## Typography

**Body Font:** Atkinson Hyperlegible Next (400, 400 italic, 700), with ui-sans-serif, system-ui fallback
**Label/Mono Font:** Atkinson Hyperlegible Mono (400, 600), with ui-monospace fallback

**Character:** A legibility-first humanist sans that does every job from the 4.25rem name to the body, paired with its own mono sibling acting as the catalogue's typewriter. One family, two voices: reading and filing.

### Hierarchy
- **Display** (700, clamp(2.5rem, 6.4vw, 4.25rem), 1.02, -0.025em): The name in the masthead only.
- **Lede** (400, clamp(1.1875rem, 2.1vw, 1.375rem), 1.45): The one-paragraph introduction, max 44ch, `text-wrap: pretty`.
- **Headline** (700, 1.5rem, 1.2, -0.012em): Drawer heads, beside the mono drawer letter.
- **Title** (700, 1.25rem, 1.3, -0.008em): Record titles, `text-wrap: balance`. An organisation name inside a title drops to 400.
- **Body** (400, 1.0625rem, 1.6): Record prose, max 68ch measure, `text-wrap: pretty`. Secondary runs (bylines, contact, field values, colophon) step down to 0.9375rem; notes to 0.875rem.
- **Call Number** (Mono 600, 0.9375rem, tabular figures): Record call numbers in the rail. Drawer letters use the same face at 1.5rem.
- **Label** (Mono 400, 0.75rem, 0.02em tracking, sentence case): Field labels (Stack, Source, See also), record kinds and dates, index counts, chat speaker labels.

### Named Rules
**The Filing Voice Rule.** Mono appears only for the catalogue's filing system: call numbers, drawer and index letters, cross-references, field labels, record kinds, counts, speaker labels. Never for prose, headings or buttons.

**The No-Caps Rule.** Labels are sentence case with 0.02em tracking. No uppercase letter-spaced labels anywhere in the build.

## Layout

A single centred column (max 64rem, side gutter clamp(20px, 5vw, 56px)). The masthead is a white band: name, role, lede and interests on the left, contact links stacked and bottom-aligned on the right from 52rem up (wrapping inline below that). Beneath it, the catalogue index: one row of six ruled cells (letter · label · count) on desktop, auto-fit cells of min 9.5rem on smaller screens.

Each drawer opens after clamp(48px, 8vw, 80px) with a head on the same two-column grid as its records: a 7.5rem margin rail, then content. Records are ruled rows (26px top, 28px bottom, 1px Hairline below), rail on the left holding the call number and the kind/dates, body on the right capped at 68ch. Inside a body, siblings are spaced 10px; a field block opens 16px down behind a dashed divider, its rows a 4.75rem label column and a value column.

Below 40rem the rail collapses to zero: the call number and kind sit in a row above the record body, and the drawer letter column narrows to 2.25rem. Anchored scrolling keeps a 24px top margin; smooth scrolling is off under reduced motion.

## Elevation & Depth

The system is flat. Depth comes from bands (white masthead and colophon against the cool ground) and from rules: 1px hairlines between records, a 2px violet rule under drawer heads, a 2px ink rule over the colophon. One object is lifted: the reference desk, because it is the only thing on the page you operate rather than read.

### Shadow Vocabulary
- **Desk lift** (`box-shadow: 0 1px 2px rgba(23, 24, 28, 0.04), 0 8px 24px -12px rgba(23, 24, 28, 0.12)`): The reference desk slip only.
- **Focus halo** (`box-shadow: 0 0 0 3px #ebe6fb`): The chat textarea on focus, with a violet border.

### Named Rules
**The One Slip Rule.** Records are never boxed or shadowed. The soft desk lift belongs to the interactive reference desk; a new surface earns it only by being an object the visitor works, not reads.

## Shapes

Near-square. Controls (buttons, the textarea, the call-number hover box, the meter) take a 3px corner, the desk 4px, the focus outline 2px. The one round form is the suggestion chip (999px), set apart as a tag you pick rather than a control you press. Lines carry most of the form: hairline rules, a dashed rule over field blocks, and a 7px by 1px dash as the list bullet. The only icon is a 12px inline-SVG outbound arrow, stroked at 1.4 in Label Ink, nudging 1px up-right and turning violet on hover.

## Components

### Buttons
Plain and decisive: ink slabs that take the stamp on hover.
- **Shape:** Gently squared (3px).
- **Primary:** Index Ink fill, Card White text, 700 at 0.9375rem, 10px 18px padding, 1px ink border.
- **Hover / Active:** Fill and border shift to Stamp Violet over 160ms on `cubic-bezier(0.16, 1, 0.3, 1)`; press scales to 0.97.
- **Disabled:** Hairline Strong fill, Quiet Ink text, no press.
- **Quiet:** Card White fill, Hairline Strong border, ink text; hover fills Stamp Wash with a violet border. Used for "Stop".

### Chips
- **Style:** Cool Ground fill, Hairline Strong border, pill corners, 0.875rem, 5px 12px.
- **State:** Hover adds a violet border and Stamp Wash fill; disabled drops to 0.55 opacity. Used for suggested questions.

### Inputs / Fields
- **Style:** Card White, 1px Hairline Strong border, 3px corners, 9px 12px, 1rem, violet caret, non-resizing.
- **Focus:** Border turns Stamp Violet, 3px Stamp Wash halo, default outline removed.

### Navigation
- **Catalogue index:** Ruled cells of mono violet letter, label, and mono tabular count. Underlines are removed; the label turns violet on hover.
- **Contact:** Ordinary ink-at-rest links; external ones carry the outbound arrow.
- **Focus (global):** 2px Stamp Violet outline, 3px offset, 2px radius.

### Record (signature)
The unit of the whole system. A margin rail with the call number (mono 600, violet, a transparent 1px box that outlines violet on hover) above a mono kind or date label; then a body of title, prose or dashed bullet lines, and a field block of mono labels against quiet values. "See also" values are mono violet cross-references to other call numbers.
- **Targeted:** When the URL targets a record, its call number fills violet with white text and stamps in: 520ms, from scale 1.35, rotate -6deg, 2px blur, 0.2 opacity, overshooting to 0.97 before settling. No animation under reduced motion.

### Reference Desk (signature)
The chat, filed as record R.1. A white slip with a Hairline Strong border, 4px corners, the desk lift, and clamp(18px, 3vw, 28px) padding. States: idle (explanation and a primary "Start the chat" button), loading (a 6px meter on the ground with a violet fill, tabular progress text), error (a collapsible detail), and ready (a scrolling log max 26rem with a 6.5rem mono speaker column, suggestion chips, and the ask field with send and stop buttons).

## Night catalogue (dark theme)

The same drawer read under a lamp. `html[data-theme]` is set before first paint from the saved choice (localStorage `theme`) or the system preference; a sun/moon toggle sits in the masthead's top row and in the drawer bar. Same hue family, with the stamp lifted to stay legible:

- Ground #111116, Card #1b1b22, Ink #ececf1, Quiet Ink #b5b7c2 (10:1), Label Ink #8f929d (6.1:1), rules #2a2b34 / #3b3d48.
- Stamp #ab9bff (8:1 on the ground), Stamp Wash #2b2552.
- Drawer front #2a1c70 with white and #d9d1ff on it. The masthead card becomes a dark card on the deep front.

The drawer front has its own tokens (`--front`, `--on-front`, `--on-front-2`), so text on the violet field never borrows card or stamp colours.

## Motion

All motion is opt-in: an inline script sets `html.motion` before paint only when JS runs and the visitor has no reduced-motion preference. Scroll states wait only after `components/Motion.tsx` attaches its observer (`html.motion-io`), so a failed bundle never hides anything. Body text is never hidden. Easing is `cubic-bezier(0.16, 1, 0.3, 1)` throughout; no bounce.

- **Filing (load, once):** the masthead card drops in from -28px and -1.6deg, settling over 760ms; the name settles word by word (520ms, 90ms stagger from 140ms); K.1 is stamped at 620ms; the drawer index settles with a 60ms stagger from 360ms.
- **Ink-in (scroll):** a record's call number fades in from 0.94 scale and 2px blur over 320ms as its rail enters; siblings that arrive together stagger 60ms (cap 4). Anything already on screen at hydration is shown at once.
- **Drawer rule:** the 2px violet rule under a drawer head draws left to right (scaleX, 700ms) and the drawer letter rises 6px (400ms).
- **Stamp (meaning):** the 520ms scale 1.35 / -6deg / blur stamp, only on K.1 and a `:target` record (reached by a call number, "See also" or the index).
- **State:** drawer bar slides in (260ms) when the masthead leaves; its 2px marker follows the active drawer (320ms, transform only); record hover raises a white layer behind the record (opacity + scaleY 0.96, 200/260ms) while the record stays still; index labels nudge 6px; buttons press to 0.96; chat messages settle (280ms); three violet dots pulse while the model thinks.
- **Theme switch:** the new theme spreads out from the toggle as a circle (View Transitions, clip-path, 620ms); the sun/moon icons cross-fade (out: scale 0.7, ±30deg, 1px blur, 140ms; in: opacity 90ms, shape 260ms); colours swap instantly underneath (transitions suspended for one frame) and the toggle keeps its hover look until the reveal ends. Without the API it switches instantly.
- **Card tilt:** with a fine pointer, the masthead card leans up to 2.5deg toward the cursor (120ms while moving, 520ms back on leave) with a soft sheen that follows the pointer.
- **Reading progress:** a 2px line at 55% stamp along the top of the drawer bar maps scroll position directly.
- **Closing address:** the colophon email underlines itself from the left on hover (420ms).
- **Reduced motion:** none of the above except colour and focus changes; everything renders at its end state, and the theme swaps instantly.

## Do's and Don'ts

### Do:
- **Do** file every new piece of work as a record in a lettered drawer with a call number in the rail that links to itself.
- **Do** cross-reference related records with mono violet "See also" call numbers.
- **Do** keep violet (#4a2fb5) to call numbers, drawer letters and rules, cross-references, focus and hover.
- **Do** separate records with 1px hairlines and open field blocks with a dashed Hairline Strong rule.
- **Do** keep body text to a 68ch measure at 1.0625rem / 1.6.
- **Do** keep Label Ink (#6b6e78) as the lightest text colour; nothing paler carries text.
- **Do** wrap every motion in a `prefers-reduced-motion` fallback.

### Don't:
- **Don't** use a hero banner, avatar or project card grid; records are ruled rows, not boxed cards.
- **Don't** colour running links violet at rest.
- **Don't** set prose, headings or buttons in the mono face.
- **Don't** add uppercase tracked labels or eyebrow text above headings; the rail's call number and kind already do that job.
- **Don't** put a shadow on anything but the masthead card and the reference desk.
- **Don't** warm the ground toward cream; it stays cool (#f7f7f9).
- **Don't** add motion outside the Motion section's vocabulary, and never replay the load sequence.
- **Don't** use the full stamp as a routine entrance; scroll-in call numbers ink in.
