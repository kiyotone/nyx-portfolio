---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["components/Armory.tsx","components/ReferenceDesk.tsx"]
---

# Surface: home (single-page portfolio)

Scope: the whole site, one page (`app/page.tsx`), plus the armory window (`components/Armory.tsx`) and the Reference desk chat (`components/ReferenceDesk.tsx`). Visitor mode: Experience, with Read obligations: most visitors are grad admissions readers or advisors at any university, with engineers second; they must still learn what he works on, open the strongest project, and find a contact link within a minute. Constraints: static export, light first load (the raytracer starts after load, behind a still poster), the ~1 GB chat model loads only when asked, works without JS except the chat and the live render. Sound is opt-in only. Unresolved: the wording of the eTech role; the weapons in the armory (Kirtan supplies models; placeholders until then).

## Direction contract

THESIS: The portfolio is a crypt archive: the work is kept as relics in a stone reliquary and read by a witchlight lantern the visitor carries. It refuses the dark portfolio with one neon accent and the horror-menu gimmick; it stays a scannable record set.

OWN-WORLD: Night ashlar (#0a090d ground, carved joints the lamp reveals), bone ink, one witchlight violet for lantern light, relic tags and interaction; iron hairlines and engraved grooves. Grenze Gotisch for the name and vault headings with a blackletter initial per vault, Alegreya to read, Alegreya SC for relic tags. Daylight is pale limestone with violet ink.

STORY: Who he is and what he builds → the vaults: Graphics & systems, the paper, work, education, currently, the reference desk → the crypt door (contact).

FIRST VIEWPORT: Left: the name carved large into the wall, lede, contact, the vault index. Right: a pointed-arch window into a raytraced armory whose lantern is the page's lamp. Signature interaction: moving the pointer moves the lantern, its shadows and the glints on the blades.

FORM: seed: none (pinned) — "Crypt archive (Recommended)": "Site becomes a gothic crypt/reliquary: carved stone, iron, a gothic serif with blackletter only on your name and section letters, witchlight lantern you move. Records become relic tags. Armory window is the hero."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
