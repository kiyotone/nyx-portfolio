---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["components/ReferenceDesk.tsx"]
---

# Surface: home (single-page portfolio)

Scope: the whole site, one page (`app/page.tsx`), plus the Reference desk chat (`components/ReferenceDesk.tsx`). Visitor mode: Read. Most visitors are grad admissions readers or advisors at any university, with engineers second. They want to know what he works on, open the strongest project, and find a contact link. Constraints: static export, light page, the ~1 GB chat model loads only when asked, works without JS except the chat. Unresolved: the wording of the eTech role.

## Direction contract

THESIS: The portfolio is a catalogue record set, not a résumé hero. Every piece of work is a record with a call number, so a reader can scan and cite it. It refuses the default hero, avatar and card grid.

OWN-WORLD: A cool white ground (not cream), near-black ink, and a single violet date-stamp ink as the accent for call numbers, drawer-head rules, cross-references, focus, and links under the pointer. Running links stay ink at rest so long reading isn't speckled with colour. Hairline ruled field blocks. A reading sans for the body, with mono only for call numbers and field labels.

STORY: Who he is → graphics and systems records → the paper → work → education → currently (his open research threads, from the existing `currently` list in content/experience.ts) → reference desk (ask the AI) → contact. Records cite each other with "See also" call numbers.

FIRST VIEWPORT: A masthead with the name and a one-line lede, contact links on the same band, then a call-number index (G Graphics & systems · P Publication · W Work · E Education · C Currently · R Reference desk) as the way forward. The first record (G.1 nyxty) starts above the fold.

FORM: Catalogue record (library card index), position 5 of 7 on the grounded list, seed:27192b276c30f982. Signature interaction: call numbers in the margin rail act as anchors that stay linkable, and the reference desk slip opens the chat in place. Motion: no motion except a subtle stamp-in when a record is targeted.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
