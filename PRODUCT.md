# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: people evaluating Kirtan for graduate study, mainly admissions readers and prospective advisors at universities in general. The site must not be written for one specific programme or school. Secondary: engineers and hiring people who arrive from GitHub, LinkedIn or a CV link. Both read on a laptop or phone, usually for a minute or two, and want to know quickly who he is, what he has built, and how to reach him.

## Product Purpose

A personal portfolio for Kirtan Kunwar, a working software engineer in Kathmandu. It shows his systems and graphics work first, then his backend and healthcare work. It also hosts an optional in-browser AI chat ("Kirtan-bot") that answers questions as him. Success: a visitor can say in one sentence what he works on, open the strongest project, and find a contact link without hunting.

## Positioning

He is a working engineer, not a student portfolio. He writes C++ engines and renderers (nyxty, Nyxel, NyxVoxLab), co-authored a published rendering paper, and has production experience on national health systems. Systems and graphics lead.

## Operating Context

Visitors come from links in CVs, applications, GitHub and LinkedIn. Static hosting is free: GitHub Pages for the site, and Hugging Face for the chat model's weights. The chat runs on the visitor's GPU through WebGPU (WebLLM). It loads only when the visitor asks for it, and the page must still work fully without it.

## Capabilities and Constraints

- Next.js (App Router) + React + Tailwind, exported as a static site.
- Content lives in `content/*.ts` as the single source of truth. The chat's system prompt is built from the same content, so the two cannot drift apart.
- The page must be fast and light. The chat model (~1 GB) never downloads unless the visitor clicks to start it.
- Browsers without WebGPU get a plain fallback with contact links.

## Brand Commitments

- Name: Kirtan Kunwar. GitHub `kiyotone`.
- Naming: **nyxty** is the runtime, **Nyxel** is the application on it, **NyxVoxLab** is the benchmark repository. **Tribhuvan**, not Tribhuwan.
- Describe the Medisha work as work on a vendor-maintained fork of openIMIS, never as upstream contribution.
- Voice: plain and direct. No hype.

## Evidence on Hand

- Experience, education, projects and the paper are in `content/`.
- Paper: Computers & Graphics 2026, doi 10.1016/j.cag.2026.104591, with his contribution stated. Its results belong to the paper and are not shown as personal stats.
- The engine benchmark numbers are dropped until they are re-verified. Do not reintroduce them.
- Never on the site: phone number, infrastructure addresses, private repo links, or any claimed security credentials (CTFs, certifications, CVEs, pentests).
- The eTech role description is a placeholder pending his own wording.

## Product Principles

1. Every claim can be checked against a linked repo, paper or role.
2. Show the work before describing the person.
3. Nothing heavy loads unless the visitor asks for it.
4. Neutral to any one school: show range and direction, not a pitch to a single programme.

## Accessibility & Inclusion

WCAG AA contrast, full keyboard access, and no reliance on motion. The site must read fine with JavaScript off, apart from the chat.
