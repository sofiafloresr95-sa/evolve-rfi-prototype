# Owner RFI flow: case study prototype

A redesigned Request for Information (RFI) flow for Evolve's owner acquisition funnel. The goal: **get more owners to finish the RFI without lowering the quality of the leads sent to sales.**

- **Live prototype:** https://sofiafloresr95-sa.github.io/evolve-rfi-prototype/
- **Source:** https://github.com/sofiafloresr95-sa/evolve-rfi-prototype
- **Built by:** Sofia Flores, for the Evolve Senior Product Designer, Growth case study

> Built for a hiring exercise. Not affiliated with Evolve. Claims shown (fees, guarantee, ratings, booking sites) are taken from Evolve's public owner landing page. Addresses, the property lookup and the service-area check are mocked.

## Try it

| What | Link parameters |
| --- | --- |
| Variant C, social ad traffic (default) | `?hero=c&channel=social` |
| Variant C, search ad traffic | `?hero=c&channel=search` |
| Control: today's "See if you qualify" button | `?hero=control` |
| Without the "why we ask" copy | `?why=0` |
| Hide the reviewer panel | `?debug=0` |

`channel` is also inferred from `utm_source` (google/bing → search, facebook/instagram/tiktok → social).

The **reviewer panel** (bottom right) switches variants and shows exactly what sales would receive and every analytics event the flow fires.

Paths worth clicking:
- **Hot lead:** whole home → `142 Aspen` → 4 bedrooms, furnished → short-term rental → as soon as possible → book a call.
- **Nurture lead:** timeshare → not sure → `Destin` → studio, unfurnished → still buying → just exploring.
- **Ineligible:** private room → No → friendly exit.
- **Out of area:** whole home → `142 Aspen Lane` → waitlist.

## 1. What I think is causing the drop-off

Today about 2 in 3 owners who start the RFI don't finish: 35% drop at the contact step and 30% at the address step.

I audited the live flow (without submitting). The current order is: how would you like to get started → property type → separate space? → bedrooms → location → currently renting → furnished → how soon → contact ("Complete").

- **Contact (35%):** it comes last, after eight answers, so order isn't the problem. The ask is. A required phone number with no reason given, no sign of what the owner gets back, and a button that just says "Complete." Early-research owners (many from social ads) are asked for a sales-call level of commitment while only curious. Baymard's testing shows unexplained required phone fields cause abandonment and fake numbers.
- **Address (30%):** typing a full address on mobile is effortful, and it feels private ("why do you need my exact address?") with no reason given.
- **The entry point:** the landing page's main "See if you qualify" button sends owners to a separate page and skips the form embedded on the same page. CTAs point to three different form URLs.

## 2. Key decisions

| Decision | Why |
| --- | --- |
| **First question in the hero (Variant C).** The property type tiles are the call to action. | One tap starts the flow and checks eligibility at the same time. Lower cost to start than a button that leads to another page. |
| **Headline matched to the traffic source** (`channel`). | Search visitors arrive with intent ("management from 10%"); social visitors are curious ("what could your home earn?"). Message match. |
| **Eligibility gates before any personal data.** Private room → separate unit with a kitchen? Timeshare → deeded? "No" goes to a friendly exit. | Protects lead quality and respects the owner's time. Unclear cases continue with a flag for sales instead of being blocked. |
| **Address as one autocomplete field** with a manual fallback, a reason, and a privacy note. Out-of-market addresses go to a waitlist. | Less typing on mobile, fewer validation errors, clear reason for asking. |
| **Bedrooms prefilled** from a property lookup; bedrooms and furnished on one screen. | Confirming is faster than typing. One step fewer. |
| **"Why we ask" copy only where it matters** (property type, address, email, phone). | Explanations reduce privacy worries, but adding a line to every obvious question just adds reading. |
| **Contact step rebuilt:** answer summary chips, explained email and phone, phone auto-formatting, inline errors, button text that matches intent ("Send my estimate" for owners just exploring). | Shows progress and value right where 35% leave, and only promises what's true. |
| **Lead score and three endings.** Hot books a call, Warm gets a call, Nurture gets the estimate by email. | More owners can finish without being pushed to a call, and sales gets a priority signal. |

Not changed: Evolve's own property-type wording, first and last name as separate fields, and every data point sales needs today.

## 3. Lift I expect and how I'd validate it

These are planning estimates to size the tests, not predictions.

**Method.** The brief gives each drop-off as a share of everyone who starts. That hides how bad each step is on its own: if fewer owners leave at the address step, more reach the contact step, so the two numbers can't simply be subtracted. So I looked at each step on its own, assumed about 1% of owners are lost at each of the other steps, and applied a relative improvement to the two problem steps. The improvement ranges are my judgment. Published form tests (autocomplete, multi-step forms, explaining why a field is needed) often report bigger wins, but those are case studies published because they won, so I scaled them down to what a single solid A/B test usually achieves.

Per 100 owners who start the RFI:

| | Today | With the changes | Main levers |
| --- | --- | --- | --- |
| Reach the address step | ~99 | ~99 | (Variant C changes who starts; measured separately) |
| Leave at the address step (step on its own) | 30% | 22–26% (13–27% relative improvement) | Autocomplete, reason + privacy note, bedroom prefill |
| Reach the contact step | ~68 | ~72–76 | More owners get past the address step |
| Leave at the contact step (step on its own) | ~51% (35 of ~68) | ~38–46% (10–25% relative improvement) | "Why we ask", summary of answers, intent-based copy, better validation |
| **Complete the RFI** | **~33** | **~39–47** | Combined, plus fewer ineligible owners reaching contact |

**What this shows:** about half of the owners who reach the contact step leave there, which is far worse than the brief's 35% suggests at first glance. That's why most of the changes focus on that step.

Variant C's hero should also raise the **start rate** (visitors who answer question 1). That is measured separately from completion.

**How I'd validate:**
- A/B test each change behind a feature flag (the URL flags here stand in for that). Run the entry point (Test 1: control vs. C) and the "why we ask" copy (Test 2) as separate tests so results can be traced to a cause.
- **Primary metric:** RFI completion rate (step view → lead submitted), with step-level drop-off from the `rfi_step_view` events.
- **Guardrails for lead quality:** share of leads sales marks qualified (MQL rate), lead-to-signup rate, cost per MQL, and the share of invalid or fake phone numbers.
- Segment by channel and device. I'd expect Variant C to help social and mobile traffic most.
- Calculate sample size from current traffic and the smallest lift worth detecting before starting, and run full weeks.

**If testing didn't show improvement:**
- **Contact:** try making phone optional for owners who choose "just exploring", or ask for email first and phone after the estimate is shown.
- **Address:** try asking for ZIP code only and collecting the full address on the sales call.
- **Diagnose before the next test:** field-level analytics (which field people leave on, error rates) and session recordings, plus a few owner interviews.
- **Bigger swing:** show a real earning estimate range before the contact step, if the data allows.
- **Look at the page, not just the form:** add a short "How it works" section that sets expectations (including that an advisor will reach out) and a "Who is Evolve" section with proof, so owners arrive at the contact step already knowing what happens next. Test it separately, measuring start rate, contact-step drop-off and qualified-lead rate. A follow-up test could repeat the first question at the end of "How it works", so owners can start right where they finish reading.

## 4. Assumptions to confirm with Evolve

- **Eligibility rules:** no private rooms in a home the owner lives in, no non-deeded timeshares, kitchen required (from Evolve's public "is my home a good fit" content). See `src/config/eligibility.ts`.
- **Data and services:** a property lookup can prefill bedrooms; a service-area check exists; owners can receive an earning estimate by email; advisors can take booked calls.
- **Lead score:** the weights are hypotheses to calibrate against historical lead-to-signup data with Sales Ops. See `src/config/scoring.ts`.

## 5. AI workflow

_Fill in with your own experience for the video:_ where AI sped you up (research synthesis, auditing the live flow, design variants, generating the code and tests) and where it slowed you down or needed correction (for example, reordering questions without knowing the live flow, brand-accurate copy, layout fixes found in testing).

## Code map

```
src/
  config/
    flags.ts         experiment flags (hero variant, channel, why copy, reviewer panel)
    eligibility.ts   property types, gate rules, mocked address search and lookup
    scoring.ts       lead score weights and tiers
    copy.ts          hero copy by channel, reassurance, "why we ask" copy
  lib/
    analytics.ts     track() → window.dataLayer + reviewer panel log
    rfi.ts           screens, answers, validation, lead payload
    dates.ts         booking days from today's date
  components/
    Hero.tsx         hero copy, Variant C first question, control card
    Steps.tsx        every step and ending
    DebugPanel.tsx   reviewer panel
  App.tsx            flow state and navigation
```

## Run locally

```bash
npm install
npm run dev
```

Build with `npm run build`; the output is in `dist/`.

Every push to `main` publishes the prototype to GitHub Pages (`.github/workflows/deploy.yml`). `netlify.toml` is included if you'd rather connect the repo to Netlify.
