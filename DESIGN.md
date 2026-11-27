---
name: Kirtan Kunwar
description: A crypt archive. The work is kept as relics in a stone reliquary and read by a witchlight lantern the visitor carries.
colors:
  night-ground: "#0a090d"
  night-stone: "#131218"
  bone: "#ebe6db"
  bone-2: "#b8b2a6"
  bone-3: "#a19b90"
  night-rule: "#211f27"
  night-rule-2: "#35323d"
  witchlight: "#b3a4ff"
  witchlight-wash: "#221c40"
  night-door: "#060508"
  night-glass: "#050407"
  limestone-ground: "#e5e5e1"
  limestone-stone: "#efefeb"
  day-ink: "#16151a"
  day-ink-2: "#3f3d46"
  day-ink-3: "#5c5a63"
  day-rule: "#cfcfca"
  day-rule-2: "#b4b4ae"
  violet-ink: "#4a2fb5"
  violet-wash: "#e1dcf4"
  day-door: "#d9d9d4"
typography:
  display:
    fontFamily: "'Grenze Gotisch', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(3.25rem, 7.2vw, 5.375rem)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontFeature: "'kern' 1, 'liga' 1, 'dlig' 1"
  initial:
    fontFamily: "'Grenze Gotisch', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(3rem, 6vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 0.8
  headline:
    fontFamily: "'Grenze Gotisch', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(1.75rem, 3.4vw, 2.375rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0"
  title:
    fontFamily: "'Alegreya', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.25
  lede:
    fontFamily: "'Alegreya', 'Iowan Old Style', Georgia, serif"
    fontSize: "clamp(1.1875rem, 1.9vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "'Alegreya', 'Iowan Old Style', Georgia, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'kern' 1, 'liga' 1, 'onum' 1"
  tag:
    fontFamily: "'Alegreya SC', 'Alegreya', Georgia, serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    letterSpacing: "0.06em"
    fontFeature: "'lnum' 1, 'tnum' 1"
  label:
    fontFamily: "'Alegreya SC', 'Alegreya', Georgia, serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    letterSpacing: "0.03em"
  readout:
    fontFamily: "'Atkinson Hyperlegible Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    fontFeature: "'tnum' 1"
rounded:
  hairline: "2px"
  control: "3px"
  slab: "4px"
  tag: "2px 9px 9px 2px"
  pill: "999px"
spacing:
  rail: "7.5rem"
  measure: "66ch"
  record: "24px"
  gutter: "clamp(20px, 5vw, 56px)"
  container: "66rem"
  vault-gap: "clamp(56px, 9vw, 96px)"
components:
  relic-tag:
    textColor: "{colors.witchlight}"
    backgroundColor: "{colors.night-ground}"
    typography: "{typography.tag}"
    rounded: "{rounded.tag}"
    padding: "1px 11px 1px 8px"
  relic-tag-hover:
    textColor: "{colors.witchlight}"
    backgroundColor: "{colors.witchlight-wash}"
  button-primary:
    backgroundColor: "{colors.witchlight}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.control}"
    padding: "9px 18px"
  button-primary-hover:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.night-ground}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.control}"
    padding: "9px 18px"
  button-quiet-hover:
    backgroundColor: "{colors.witchlight-wash}"
  render-pass:
    textColor: "{colors.bone-2}"
    typography: "{typography.readout}"
    rounded: "{rounded.control}"
    padding: "3px 8px"
  render-pass-active:
    backgroundColor: "{colors.witchlight}"
    textColor: "{colors.night-ground}"
  switch:
    backgroundColor: "{colors.night-ground}"
    textColor: "{colors.bone}"
    rounded: "{rounded.pill}"
    size: "38px"
  chip:
    backgroundColor: "{colors.night-ground}"
    textColor: "{colors.bone}"
    rounded: "{rounded.pill}"
    padding: "4px 13px"
  input-ask:
    backgroundColor: "{colors.night-ground}"
    textColor: "{colors.bone}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  desk:
    backgroundColor: "{colors.night-stone}"
    rounded: "{rounded.slab}"
    padding: "clamp(18px, 3vw, 28px)"
  crypt-door:
    backgroundColor: "{colors.night-door}"
---

# Design System: Kirtan Kunwar

## Overview

**Creative North Star: "The Crypt Archive"**

The portfolio is a stone reliquary after hours. Kirtan's work hangs on the wall as relics, each one under an iron tag, and the visitor carries a witchlight lantern that shows the masonry where it falls. Night is the default and is also what renders without JavaScript. The light switch shows the same crypt by day, in pale limestone with violet ink. Underneath, the page is a plain record set that can be scanned in a minute: six vaults, a two-column index, a tag rail on the left and readable Alegreya in a 66ch column.

The atmosphere lives behind the type and never in it. Behind everything sits the ashlar wall, a running-bond tile that scrolls with the page. The lamp brightens that wall with a color-dodge blend, and the crypt air sits on top of it. None of this sits above a word. The signature is the armory: a live WebGL2 raytraced stretch of crypt wall that fills the right of the masthead with no frame, its edges dissolving into the page's own stone. Its lantern stays where it hangs until the visitor picks it up and drags it; the shadows and the glints on the blades go with it.

Dread, not startle. The world uses a failing bulb, eyes in the margin that leave when the light reaches them, and tags knocked askew while you were not looking. It never uses a jump, a flash, or sound the visitor did not ask for.

**Key Characteristics:**
- Night ashlar ground with joints a few levels darker than the stone, invisible until the lamp reaches them.
- One accent, witchlight violet, for lantern light, relic tags, vault initials and interaction.
- Blackletter only for the carved name, vault initials and vault headings. Everything read is Alegreya.
- Engraved grooves (a dark cut over a hairline of light) instead of boxes and borders.
- A live raytraced armory, blended into the masthead wall, whose lantern the visitor drags, behind a still poster.
- Every after-hours effect is behind the text, and none of it runs in daylight or under reduced motion.

## Colors

Two lights over one crypt: near-black violet stone read in bone ink by night, and pale limestone read in near-black ink by day. Each theme has a single violet.

### Primary
- **Witchlight** (night, `witchlight`): the lantern's colour. It marks relic tags, vault initials and index letters, cross-references, list diamonds, focus rings, hover, the primary button, the drawer-bar marker and progress line, selection, and the caret. It is 9.1:1 on the night ground.
- **Violet Ink** (day, `violet-ink`): Witchlight's daylight counterpart, in the same roles. It is 7.0:1 on limestone.
- **Witchlight Wash / Violet Wash** (`witchlight-wash`, `violet-wash`): the tinted ground for hovered tags, chips and quiet buttons, the pressed sound switch, the textarea focus halo, and the brief lit flash on a `:target` record.

### Neutral
- **Night Ground** (`night-ground`): the wall. The ashlar tile draws only joints, #09080c at 2px, a few levels under the stone; every block is the same stone, because a lighter block lights up as a flat panel under the lamp.
- **Night Stone** (`night-stone`): the raised slab of the reference desk.
- **Bone / Bone 2 / Bone 3** (`bone`, `bone-2`, `bone-3`): body ink, secondary ink (9.9:1), and label ink (7.2:1 on ground, 6.8:1 on stone). The globals.css comment records label ink at 5.1:1 at the lamp's brightest point over the lightest stone, grain included.
- **Night Rule / Rule 2** (`night-rule`, `night-rule-2`): meter track, and the iron hairline on tags, controls and the door arch.
- **Night Door** (`night-door`): the darker stone of the crypt door at the foot of the page.
- **Limestone Ground / Stone** (`limestone-ground`, `limestone-stone`): the daylight wall and desk. Joints only, #d8d8d3 at 1.5px on the limestone ground.
- **Day Ink / Ink 2 / Ink 3** (`day-ink`, `day-ink-2`, `day-ink-3`): body ink, secondary ink (9.6:1), and label ink (5.3:1).
- **Day Rule / Rule 2, Day Door** (`day-rule`, `day-rule-2`, `day-door`): the same roles as their night counterparts.
- **Grooves** (sidecar): a dark cut `rgba(0,0,0,0.85)` over a light `rgba(255,255,255,0.05)` by night, and `rgba(40,38,46,0.2)` over `rgba(255,255,255,0.75)` by day.

### Named Rules
**The One Lantern Rule.** Violet is the only hue on the page, and it belongs to light and to the archive's apparatus: tags, initials, cross-references, focus, hover and controls. Prose, record titles and running links at rest stay in ink.

**The Ink-At-Rest Rule.** Running links are ink with a Rule 2 underline (1px, offset 0.22em). They turn violet under the pointer and never before.

**The Same Crypt Rule.** Daylight is the same room with the lights on: same tile, same grooves, same components, same single violet. The lamp, air and eyes are night-only. A new surface defines both themes, or it is not finished.

## Typography

**Display Font:** Grenze Gotisch 600/700 (with Iowan Old Style, Georgia)
**Body Font:** Alegreya 400/500/700 and italic (with Iowan Old Style, Georgia)
**Label Font:** Alegreya SC 400/700
**Readout Font:** Atkinson Hyperlegible Mono 400, for the renderer only

**Character:** a carved blackletter for what is cut into the wall, and a warm calligraphic book face for everything you read. The small caps of the same family carry the archive's labelling voice, so tags and labels feel engraved rather than typed.

### Hierarchy
- **Display** (Grenze Gotisch 700, clamp 3.25–5.375rem, 0.9): the name only, one word per line, with discretionary ligatures.
- **Initial** (Grenze Gotisch 700, clamp 3–4.25rem, 0.8, witchlight): one blackletter capital per vault head. The same letter repeats at 1.375rem in the index and at 1.125rem in the drawer bar.
- **Headline** (Grenze Gotisch 600, clamp 1.75–2.375rem, 1, balanced): vault headings, plus the crypt door's line at clamp 1.875–3.25rem / 1.05.
- **Title** (Alegreya 700, 1.375rem, 1.25, balanced): relic titles. The organisation follows in 500 weight in Ink 2.
- **Lede** (Alegreya 400, clamp 1.1875–1.3125rem, 1.5, 34ch, pretty wrap): the masthead lede.
- **Body** (Alegreya 400, 1.125rem, 1.6, old-style figures, 66ch measure): all reading text.
- **Tag** (Alegreya SC 700, 0.9375rem, 0.06em, lining tabular figures, witchlight): relic call numbers (G.1) and cross-references (0.05em).
- **Label** (Alegreya SC 400, 0.9375rem, 0.03–0.04em, Ink 3): field terms, record kinds, index title and counts, speaker labels, the site line, and the end line.
- **Readout** (Atkinson Hyperlegible Mono 400, 0.75rem, tabular): the armory's status line and its render-pass switch. Nothing else.

### Named Rules
**The Carved-Only Rule.** Blackletter is for things cut into the stone: the name, vault initials, vault headings, the drawer-bar name and the door line. It never sets a sentence you have to read, a button, or a label.

**The Small Caps Voice Rule.** Labels are set in Alegreya SC with lowercase input and light tracking, never uppercase with wide letter-spacing.

**The Instrument Rule.** Mono means a measurement from the renderer: triangles, samples, render pass. If the text is not reporting on the machine, it is not mono.

## Layout

There is one centred column, `min(100% − 2×gutter, 66rem)`, with a gutter of clamp(20px, 5vw, 56px). The masthead is a two-column grid: the text on the left, and the armory on the right at minmax(280px, 25rem), with a clamp(32px, 6vw, 80px) gap. Each vault opens with a head on a 7.5rem rail (initial, then heading), sitting on an engraved groove. Each relic uses the same rail: the tag and kind in the rail, the body capped at 66ch. Records are separated by a groove with 24px padding. Vaults are spaced clamp(56px, 9vw, 96px) apart. The index is two columns with a 28px gap, and each row is a groove.

Below 52rem the masthead becomes one column, reordered so the armory follows the lede and stays in the first screen (name, role, lede, the armory as a full-width square band of wall, max 78vh, soft at top and foot, interests, fields, index). The index collapses to one column, and the drawer bar drops its labels to letters only. Below 44rem the rail sits above the body as a horizontal row, and field rows stack. Below 26rem the drawer bar drops the name, and the letters spread across the full width.

The drawer bar is a fixed 50px strip. It slides in once the masthead is gone and carries a 2px reading-progress line along its top edge and a 2px marker under the current vault. Scroll padding and record scroll margin are 64px to clear it.

## Elevation & Depth

Depth comes from carving and light, not lift. Surfaces are flat stone. Separations are engraved grooves: a 1px dark cut with a 1px inset highlight under it. The page's depth is in the room behind it, stacked in this order:

1. **The wall**: the ashlar tile (960×240, running bond) on `html`, scrolling with the page.
2. **The lamp**: a 256px radial disc on the root layer at z-index −1 with `mix-blend-mode: color-dodge`, scaled to 620–1150px. Its tint is `rgb(150,145,182)` at alpha 0.6 → 0.5 (22%) → 0.3 (42%) → 0.11 (62%) → 0.03 (80%) → 0, which reads as a held core, a firm shoulder and a short fall-off. Dodge lifts lit stone by up to about 2.5× and leaves the joints dark, so the masonry shows where the light is. Its opacity eases from 1 to 0.55 as the visitor scrolls to the foot of the page (descent).
3. **The air** (in `.room`, z-index −1): still fractal grain at 3% (it also dithers the lamp against banding), and a vignette closing to `rgba(0,0,0,0.6)` at the edges.
4. **The eyes**: two 7×3px slits in lamp colour `rgb(217,209,255)`, tilted ±14°, in the side margins only.

The armory is the one place with real depth: a raytraced scene with no frame at all, masked to nothing at its left and lower edges so it reads as more of the same wall.

### Shadow Vocabulary
- **Slab** (`--shadow`): a 1px inset top highlight and a long soft drop (night `0 24px 48px -28px rgba(0,0,0,0.95)`, day `0 18px 40px -26px rgba(22,21,26,0.35)`). This is the reference desk only.
- **Groove**: a `1px solid` dark border with `box-shadow: 0 1px 0 <groove-hi> inset`. This marks every rule in the archive.

### Named Rules
**The Behind-The-Words Rule.** Every after-hours effect lives in the room (z-index −1, behind every surface and word) or moves a tag rail. None sits over text, dims text, or changes a word. A record's text never moves.

**The One Slab Rule.** Relics are never boxed or shadowed. The slab lift belongs to the reference desk, the one object the visitor works rather than reads.

## Shapes

The geometry is the two-centred pointed arch: each side is an arc centred on the opposite springing point, springing at 31% of the height. It survives only as the hairline door arch at the foot of the page, which adds an inner arch and a centre line. The armory is deliberately not an opening: it has no arch and no frame.

Corners are cut, not soft: 2px for focus rings, 3px for controls and fields, 4px for the desk. The relic tag alone is asymmetric (2px 9px 9px 2px), an iron tag with a punched hole: a 6px recessed circle cut into its leading end. List items hang on a 7px violet-outlined diamond. Pills (999px) are reserved for the round switches and the desk's suggestion chips.

## Components

### Relic Tag (signature)
An iron call-number tag on the rail of every relic.
- **Shape:** 2px 9px 9px 2px, a 1px Rule 2 hairline, ground fill, and a 6px punched hole drawn as an inset ring over the groove colour.
- **Type:** Tag style in witchlight, with lining tabular figures.
- **Hover:** the border turns witchlight and the fill turns to the wash (160ms).
- **Behaviour:** links to its own record. Arriving at a record by its tag lights it for 2.2s with a wash that fades back out. On scroll-in, the tag inks in (opacity and a 2px blur, 520ms, staggered by 60ms up to five). By night, a tag the visitor scrolled past may come back knocked askew (±2.5–6°, a few px off) and straightens 520ms after it is seen, over 1200ms on `cubic-bezier(0.45, 0, 0.25, 1)`. This is never more than once per 2.5s, and never in daylight.

### Vault Head
The vault's blackletter initial in witchlight on the 7.5rem rail, the Headline beside it, with an engraved groove under both. The initial inks in on scroll like a tag.

### Vault Index
"Catalogue of work" in Label style over a two-column list of grooved rows: initial (Grenze 1.375rem, witchlight), label (Alegreya 1.0625rem) and count (tabular small caps, Ink 3). On hover the label turns witchlight. On load the rows settle in after the name, staggered by 55ms.

### Armory (signature)
A live WebGL2 path-traced stretch of crypt wall: ashlar matching the page's coursing, flagstones, an oak and iron rack, an iron lantern on a chain, and the weapons named in `content/armory.ts` (placeholder greatsword, crossed daggers and halberd until real models land).

- **Placement:** on wide screens it is absolutely positioned across the right of the masthead, `min(64vw, 1080px)` wide and the masthead's full height, under the text. A two-layer mask (intersected) fades it from transparent at its left edge to opaque at 44%, and from transparent at the top and foot (12% and the last 30%), so the render has no edge anywhere. The render-pass caption sits at its lower right. Below 52rem it is a full-width square band after the lede, faded at top and foot.
- **The lantern is carried, not followed:** it hangs at `POSTER_LIGHT` (0.05, 1.72, −1.45), the poster's own position, and stays there until the visitor grabs it. An invisible 68px round grip (`.lantern-grip`) sits over the projected lantern; dragging unprojects the pointer onto the plane z = −1.45, clamped to x −1.25…1.3 and y 0.95…2.45. On release it swings back against the throw on its chain (amplitude from release speed, ±0.14 max, decay 0.55s, about 0.86 Hz) and settles; the render then converges and stops. Arrow keys move it 0.05 (Shift 0.15). The grip shows a faint witchlight ring on hover and while carried, and breathes twice (2400ms) before it is first moved. Reduced motion: no swing, no breathing. The page bulb's flicker still dims the lantern.
- **Camera:** at (0.1, 1.3, 2.15) looking at (−0.38, 1.24, −2.0), 40° vertical field of view, so the rack sits in the right, fully opaque part of the frame.
- **Look constants** (renderer.ts): light power 1.15, colour `(0.8, 0.76, 1.0) × power`, light radius 0.04, exposure 1.6, haze density 0.0055 (single-scatter in-scattering of lantern light along each camera ray), ACES tone map, sRGB gamma 2.2 and ±0.5/255 dither. Paths have two bounces, fireflies are clamped at 2.5, and the image converges at 640 spp. In daylight a high window adds a sun from (−0.45, 0.78, 0.42) at 2.4, and the ambient term rises from (0.009, 0.009, 0.013) to (0.09, 0.095, 0.11).
- **Materials** (scene.ts, albedo / roughness / metalness): steel 0.92,0.92,0.95 / 0.3 / 1; darksteel 0.6,0.6,0.65 / 0.33 / 1; rust 0.15,0.105,0.085 / 0.6 / 0.5; iron 0.2,0.2,0.22 / 0.55 / 0.85; brass 0.62,0.5,0.32 / 0.34 / 1; oak 0.075,0.05,0.036 / 0.7 / 0; leather 0.07,0.035,0.03 / 0.8 / 0; stone 0.12,0.118,0.13 / 0.88 / 0; bone 0.62,0.58,0.5 / 0.6 / 0. The analytic ashlar and flagstones mix their mortar at about 0.03 albedo with stone near 0.1, and a few damp flags drop to roughness 0.16 so they mirror the lantern.
- **Caption:** the readout status line (Ink 3), and once live, a render-pass switch (Lit, Normals, Depth, BVH cost) of mono 0.75rem buttons with a 3px corner and a 1px Rule 2 border. On hover they turn witchlight, and the pressed button is filled witchlight. Press scales to 0.96.

### Reference Desk
The one raised object: a Night Stone slab, 1px Rule 2 border, 4px corner, the Slab shadow, and clamp(18–28px) padding.
- **Primary button:** witchlight fill, ground text, 700 weight, 1rem, 3px, 9px 18px. On hover it fills with ink. Press scales to 0.96. Disabled is Rule 2 with Ink 2 text.
- **Quiet button:** transparent with a Rule 2 border. On hover it takes the wash and a witchlight border.
- **Chips:** ground fill, Rule 2 border, pill, 0.9375rem. On hover they take the wash and a witchlight border.
- **Ask field:** ground fill, Rule 2 border, 3px. On focus the border turns witchlight with a 3px wash halo.
- **Log:** a 6.5rem small-caps speaker column (the assistant's in witchlight), with messages settling in over 280ms. The meter is a 6px bar with a witchlight fill.

### Crypt Door
The foot of the page is a darker door stone with a groove top edge. The hairline pointed arch stands at the right at 80% opacity. The door line is in Grenze 600, and the email inside it is Alegreya 700 in witchlight, with a 1px Rule 2 underline that a 2px witchlight line draws across on hover or focus (420ms).

### Switches
Two 38px round buttons (32px in the drawer bar) with a Rule 2 border on ground, using SVG line icons (1.5–1.8 stroke).
- **Light switch:** shows the state it will switch to (a moon by day, a sun by night) with a cross-fade, scale and rotate. Lights on spreads daylight out from the switch as a circle (view transition, 620ms). Lights out falls into the dark and stutters twice, never back above a quarter (560ms linear). Colours switch at once, with every transition suspended, and only the icons animate.
- **Sound switch:** off on every visit. The sound is Web Audio synthesis: room tone, a draught, drips with a stone echo, and an occasional chain. It fades in over about 0.6s and suspends when the tab is hidden. When pressed it fills with the wash and a witchlight border.

### Drawer Bar
A fixed 50px ground strip with a groove underside. The name in Grenze 1.25rem on the left, vault initials and labels on the right (Ink 2, turning ink on hover or when current), a 2px witchlight marker under the current vault, and a 2px reading-progress line at 55%. It slides down over 260ms.

### Motion vocabulary
- **House ease** `cubic-bezier(0.16, 1, 0.3, 1)`: every state change (160ms for colour, 120ms for press scale to 0.96).
- **Settle** (opacity, a 6px rise, 3px blur): the name's words (900ms, staggered by 110ms), index rows, and desk messages.
- **Unveil** (a bottom-up clip, 1100ms): the armory on load.
- **Ink-in** (opacity and a 2px blur, 520ms): tags and vault initials on scroll.
- **Askew** (`cubic-bezier(0.45, 0, 0.25, 1)`, 1200ms): tags straightening. Ease-in-out, because the house ease's fast start reads as a snap.
- **The lamp:** one rAF loop in `Room.tsx` that also drives the raytracer through frame hooks in `lib/lamp.ts`. It follows the pointer with stiffness 6.5. After 3.2s at rest it sways like a bulb on a cord (a ±90px swing, a ±10px bob at twice the rate). It comes on with a 900ms stutter. It flickers every 9–23s, and 30% of flickers are long (1150ms) and may bring out the eyes.
- **The eyes:** first appear after 14s and then every 26–40s, in margins at least 90px wide, never within the lamp's reach. They fade in over 1.6s, blink every 1.8–4.2s, and leave in 120ms when the light comes near or after 9s.
- **Reduced motion:** no `motion` class, so there is no load, scroll, askew, flicker, sway or eyes. The lamp tracks without easing, and theme changes switch instantly.

## Do's and Don'ts

### Do:
- **Do** keep every atmospheric layer at z-index −1 or on the rail. Run any new continuous animation as a frame hook in Room's single rAF loop, writing only transform and opacity, so it sleeps when nothing moves.
- **Do** show a still poster before any live render, and keep it as the no-JS / no-WebGL2 state.
- **Do** separate with engraved grooves (a dark 1px cut over a 1px inset highlight), not borders or cards.
- **Do** let the armory dissolve into the page; never frame it.
- **Do** hold label ink at or above 5:1 at the lamp's brightest point (night Ink 3 is 7.2:1 bare and 5.1:1 under the lamp; day Ink 3 is 5.3:1).
- **Do** give every new component both themes, with the same single violet in each.
- **Do** keep sound opt-in, not remembered, and silent in hidden tabs.

### Don't:
- **Don't** set prose, buttons or labels in Grenze Gotisch; it is for carved things only.
- **Don't** use mono for anything but the renderer's readout and its render-pass switch.
- **Don't** introduce a second accent hue, a neon glow, or violet on body text at rest.
- **Don't** box or shadow relics; the slab shadow is the reference desk's alone.
- **Don't** let any effect sit over text, dim text, move a record's words, or flash faster than a bulb flicker (the lights-out stutter never returns above a quarter).
- **Don't** startle: nothing sudden enters the reading column, and nothing plays sound unasked.
- **Don't** sway the armory's lantern, or keep the GPU busy on an idle, converged page.
- **Don't** use uppercase wide-tracked labels; the archive labels in small caps.
