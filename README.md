# Treasure Alelume - Economics Research Portfolio

A static portfolio that leads with what each study found. Plain HTML, CSS and JavaScript, no build step.

## Main pages

- `index.html` - headline chart, four findings, thesis and collaborations
- `research.html` - all nine works with finding, data and method
- `about.html` - research biography, methods, tools and education
- `get-in-touch.html` - email/phone contact and enquiry form
- `work-*.html` - three Research abstract pages and one expanded Article page
- `article-*.html` - five short article summaries, each with a button to request the full paper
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
node tests/home-hero.cjs           # homepage, and chart values against the full paper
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

Each `article-*.html` page is a summary of about 800 words, not the full paper. It has six
sections (Introduction, Method, Findings, Limitations, Conclusion, References), one table
and one or two charts. Old section links still work through anchor aliases. Every page
opens with a short brief (the question, the finding, what it can't show) and key facts.

| Page | Charts from the paper | Table from the paper |
|---|---|---|
| Electricity | Figures 1 and 3 | Table 4 |
| Food prices | Figure 4 | Table 3 |
| Graduate mismatch | Figures 1 and 3 | Table 5 |
| Minimum wage | Figures 1 and 2 | Table 3 |
| AI and graduate jobs | Figures 2 and 3 | Table 4 |

Charts and tables are renumbered on the page. Every chart is an inline SVG (`.chart` in
`assets/styles.css`) that uses the site's fonts and colours in light and dark mode. Values
come from the papers' tables and text and from the Stata results files, never from reading
the pictures. The food-price intervals for the earlier basket were recalculated from the
analysis dataset with the paper's own model, which also reproduces the published estimates.
The first minimum-wage chart still links to its original Stata version.

**Request full paper** appears at the top and end of each page. It opens
`get-in-touch.html?paper=<article>`, which fills in the enquiry type and the paper's title
for both the form and WhatsApp. Titles are listed in `fullPapers` in `assets/site.js`.
Papers are sent by hand; no paper is stored on the site.

Table cells match the full papers. Website-only differences: p-values of
0.000 show as <0.001, the minimum-wage tables write ₦70,000, and the AI table gives separate
sample sizes for each model. `tests/portfolio-full-paper-manifest.json` records the full set,
and `node tests/portfolio-articles.cjs` checks the kept tables against it.

Word files, full papers, datasets, Stata logs and replication packages stay outside the
public repository. No publication or peer-review status is asserted.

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
only gives them dark values and must stay the last stylesheet. Photos are never recoloured. `tests/theme.cjs` checks theme behaviour and that every text colour
pair reaches 4.5:1 contrast in both modes.

## Fonts and sharing image

Schibsted Grotesk (headings and interface) and Source Serif 4 (long reading) are served
from `assets/fonts/` under the SIL Open Font License; the licence files sit beside them.
Schibsted Grotesk has no naira sign, so ₦ falls back to a system font.

`assets/social-preview.png` (1200 x 630) is the image shown when a page is shared. Canonical
and sharing addresses use `https://treasurealelume.vercel.app/`.
If the site moves, update them on every page; `tests/site-shell.cjs` holds the same address.
