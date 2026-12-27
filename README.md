# Treasure Alelume - Economics Research Portfolio

A static portfolio that leads with what each study found. Plain HTML, CSS and JavaScript, no build step.

## Main pages

- `index.html` - headline chart, four findings, thesis and collaborations
- `research.html` - all nine works with finding, data and method
- `about.html` - research biography, methods, tools and education
- `get-in-touch.html` - email/phone contact and enquiry form
- `work-*.html` - three Research abstract pages and one expanded Article page
- `article-*.html` - five personal articles with tables, figures and sticky contents
- `assets/Treasure-Alelume-CV.pdf` - downloadable CV

The work pages distinguish Treasure's undergraduate thesis, Research collaborations and collaborative Article and do not claim that any work is peer reviewed or published. Full collaborative manuscripts are intentionally not distributed through the site.

## Research pages

The three Research pages open with the study's key facts (period, focus, method), then
one readable abstract, the confirmed contribution and a link to the next piece. The
thesis page also lists the direction of each main relationship; those directions come
from its abstract. Old section fragments still resolve through invisible anchors, and
the back link returns to the full Work list.

All four `work-*.html` pages include the user-confirmed contribution:
"Literature review, methodology and econometric analysis."

The thesis abstract is copied from its original PDF. ECOWAS and public-debt
summaries were drafted from the previous case-study content; their source PDFs
do not contain abstracts. Do not invent or label those summaries as verbatim.
Keep methodological caveats separate from the source abstracts.

Add contribution details only when Treasure confirms them; add publication details and
links only when verified. Omit unavailable sections rather than placeholders.

## Local preview

```bash
python -m http.server 8001
```

Open `http://localhost:8001`.

## Work list and filters

Each `.work-card` inside `#work-results` declares `data-work-type` (`article` or
`research`) and `data-work-subtype` (`personal` or `collaboration`). To add a work, copy
a card and fill in its title, one-sentence finding, type, data and method, then update
the counts written on the pages ("nine").

There are two independent filter groups: type (All, Articles, Research) and who did the
work (Everyone, Solo, Collaborations). The page opens on everything. `?type=article` and
`?type=research` open on that type. A status line shows how many works match, and a
message appears when none do. Current counts are Research 3 (Solo 1, Collaborations 2)
and Articles 6 (Solo 5, Collaborations 1).

Without JavaScript the controls stay hidden and all works remain visible. The filter bar
sticks below the navigation on wider screens and scrolls away on phones.

## Contact delivery

The enquiry form posts to [Web3Forms](https://docs.web3forms.com/), which emails each
message to the address its access key was created for. The key sits in a hidden field in
`get-in-touch.html`. It is public by design; it only allows sending to that inbox. To send
messages elsewhere, create a key for the new address and replace the value.

With JavaScript the visitor stays on the page, required fields are checked, double
submissions are blocked and details are kept if sending fails. Without it, the form posts
normally and returns to `get-in-touch.html#sent`. That address must be on the same domain,
so update it if the site moves. A hidden checkbox filters simple spam bots.

**Send on WhatsApp** opens a chat with +234 702 503 1893 and fills in the visitor's name, need
and project details from the form, or a short greeting if it is empty. The visitor presses
send in WhatsApp; nothing passes through this site.

The free plan has a monthly message limit. Do not send confidential research data through
the form. No submissions are stored in this repository.

## Checks

With Playwright available to Node and the local server running:

```bash
node tests/site-shell.cjs          # links, metadata, navigation on all 16 routes
node tests/home-hero.cjs           # homepage, and chart values against the article table
node tests/work-filters.cjs
node tests/about-page.cjs
node tests/contact-ui.cjs          # mocks delivery; never sends real email
node tests/article-details.cjs     # also run by abstract-pages.cjs
node tests/original-abstracts.cjs
node tests/portfolio-articles.cjs
node tests/theme.cjs
```

The default test URL is `http://127.0.0.1:8003/research.html`; set `PORTFOLIO_TEST_URL`
to use another port or the deployed page. `PORTFOLIO_BROWSER` defaults to `msedge` and
can be set to `chrome`. The tests cover desktop, tablet and phone widths, keyboard use,
and JavaScript-off and script-failure fallbacks.

## Expanded article detail pages

The monetary-policy article uses `article-detail-page`, with article-only styles in
`assets/article-detail.css` and navigation in `assets/article-detail.js`. Keep the
printed title wording (displayed in sentence case, not all caps) and a single
verbatim abstract from the user-approved source, followed
by Background, What the article examines, Discussion and takeaways, Limitations,
and the confirmed contribution for collaborative articles. Publication details and
links are omitted unless verified; never distribute private manuscripts or review
registers with the site. The current abstract is transcribed verbatim from page 2
of the original monetary-policy PDF, as confirmed by the user on 16 October 2026.
Do not substitute the private corrected reading edition's replacement abstract.
The thesis abstract likewise follows page ix (PDF page 9) of its original, including
its keywords. Keep keywords in their own paragraph below the abstract, not inline.
All four pages display the abstract/summary body as one continuous paragraph,
as requested on 16 October 2026. Paragraph and layout line breaks are
joined with spaces; the original wording is unchanged. Keep editorial qualifications
outside the source abstract. The supplied
ECOWAS and public-debt originals contain no abstract, so their existing portfolio
summaries must not be described as verbatim manuscript abstracts. Request source
abstract text before replacing those summaries.

Use a native `.article-contents` navigation linking to the existing section IDs.
It sticks below the site header on desktop; below 900px an enhanced sticky section
selector replaces it. On phones the header scrolls away and the selector sits at the top. The active link uses `aria-current="location"`; scrolling,
anchor clicks and the selector keep the current section in sync. Header and mobile
bar heights determine the sticky and bookmark offsets. Without JavaScript or when
the script fails, readable sections and native contents links remain available.
Preserve old question/design/evidence/quality/limits anchors as aliases to the
appropriate sections. Article back links and end-of-page return links select
`research.html?type=article`. The original monetary-policy article returns to All
Articles; the new personal articles link to the next personal article and All Articles. Research navigation stays within Research:
thesis → ECOWAS → public debt → All Research.

Run `node tests/article-details.cjs` to verify five viewport sizes, desktop/mobile
stickiness, scrolling and keyboard navigation, abstract fidelity, old bookmarks,
resizing, category navigation, and JavaScript-off/script-failure fallbacks.

## October 2026 personal articles

Five reviewed portfolio manuscripts are published as `article-*.html` under
Articles / Solo. Current work counts are Research 3 (Solo 1,
Collaborations 2) and Articles 6 (Solo 5, Collaborations 1).

The electricity, food-price/nutrition, graduate-mismatch, minimum-wage and GenAI
articles retain the latest approved portfolio prose, source tables, charts,
references and methodological caveats. All five use the 17 October shared-outline
editions: M01 and M04 Shared Outline, M02 All Tables Figures, M09 All Full Research
Tables and Charts, and P08 All Tables Charts. Every article has eight main sections:
Introduction, Research question, Data and methodology, Findings and discussion,
Implications, Limitations, Conclusion, and References. Original section bookmarks
remain available through anchor aliases. No abstract is fabricated.

Three editorial corrections are applied on the website only; source Word files
are unchanged. P08 Table 4 identifies separate sample and household-cluster counts
for exposure (4,734 / 3,682), weekly hours (4,530 / 3,561) and earnings
(2,025 / 1,632, restricted to 2024 Q3–Q4). Rounded p-values of 0.000 in P08
Table 4 and M09 Tables 3 and 6 are displayed as <0.001. M04 Limitations explicitly
states repeated-cross-section, benchmark, earnings-sample and non-causal limits.
Model estimates are not rerun or changed.

Later website-only edits: M09 tables write ₦70,000 instead of N70,000 or N70000; the M04
title reads "Are Nigerian graduates in jobs that use their qualifications?"; one use of
"labor" in the M02 text is now "labour"; and two drafting notes about which tables were
included were removed from M09 and P08. M09 Figure 1 is redrawn as an inline SVG from the
values in M09 Table 1, spaced by calendar quarter so the missing Q4 2023 is visible. Its
original Stata PNG is unchanged and linked from the caption.

Every article opens with a short brief (the question, the finding, what it can't show) and
its key facts, above the unchanged article text.

These pages reuse `article-detail.js` for sticky contents and mobile section
selection, with table and figure styles in `assets/article-detail.css`.
All source tables remain semantic, keyboard-scrollable and readable without
JavaScript. The 31 data tables and 19 chart files come from the reviewed documents,
not redrawn with invented data. The M02 dietary-diversity chart shows both visits.

All five personal articles include every table and chart from their corresponding
full papers: M01 7 tables / 3 charts, M02 5 / 4, M04 8 / 3, M09 7 / 5, and P08 4 / 4.
M01 and M04 use the unabridged full-paper tables, including sample construction,
variable definitions and appendix tables, with original numbering and notes.
Appendix tables sit beside the relevant discussion within the eight-section layout.
The full-paper table grid and chart hashes are recorded in
`tests/portfolio-full-paper-manifest.json`; the static checks verify actual table
cells, rows, columns, source notes and image bytes rather than relying on counts.

Only the article text and embedded aggregate figures are published. Word files,
full academic manuscripts, household/firm datasets, Stata logs, scripts and ZIP
replication packages stay outside the public repository. No publication or
peer-review status is asserted. Run `node tests/portfolio-articles.cjs` for source
structure, asset, category, navigation and confidentiality-boundary checks.

## Light and dark appearance

All routes load `assets/theme.css` and the early, parser-blocking `assets/theme.js`.
The theme script resolves System / Light / Dark before the body is parsed and adds
one icon-only native button to the navigation after DOM initialization. Clicking
cycles Monitor (System) -> Sun (Light) -> Moon (Dark) -> Monitor. There is no visible
label or dropdown. A dynamic accessible name and tooltip state the current mode
and the next action; native Enter/Space activation and a 44px target are retained.
The navigation, including this button, is always visible on phones. System is the
default; explicit choices persist in localStorage and sync across tabs. OS theme
changes are followed only in System mode. Invalid or unavailable storage never
prevents reading or switching. Without JavaScript, the original light site remains
readable and no non-functional theme button is shown.

Colours are CSS variables defined at the top of `assets/styles.css`; `assets/theme.css`
only gives them dark values and must stay the last stylesheet. Source charts and photos
are never recoloured. `tests/theme.cjs` checks theme behaviour and that every text colour
pair reaches 4.5:1 contrast in both modes.

## Fonts and sharing image

Schibsted Grotesk (headings and interface) and Source Serif 4 (long reading) are served
from `assets/fonts/` under the SIL Open Font License; the licence files sit beside them.
Schibsted Grotesk has no naira sign, so ₦ falls back to a system font.

`assets/social-preview.png` (1200 x 630) is the image shown when a page is shared. Canonical
and sharing addresses use `https://treasurealelume.vercel.app/`.
If the site moves, update them on every page; `tests/site-shell.cjs` holds the same address.
