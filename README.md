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
- **Hot lead:** whole home → `142 Aspen` → 4 bedrooms, furnished → currently renting: yes → as soon as possible → book a call.
- **Nurture lead:** timeshare → not sure → `Destin` → studio, unfurnished → currently renting: no → no firm timeframe.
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
| **Contact step rebuilt:** answer summary chips, explained email and phone, phone auto-formatting, inline errors, button text that matches intent ("Send my estimate" for owners with no firm timeframe). | Shows progress and value right where 35% leave, and only promises what's true. |
| **Lead score and three endings.** Hot books a call, Warm gets a call, Nurture gets the estimate by email. | More owners can finish without being pushed to a call, and sales gets a priority signal. |

Not changed: Evolve's own property-type wording, first and last name as separate fields, and every data point sales needs today.

## 3. Lift I expect and how I'd validate it

**My hypothesis: completion goes from about 33% to roughly 40%.** No one can predict the real number before testing. Results like these vary a lot by audience, traffic source, device and season, and published test results are skewed toward the wins. I use these numbers for two things only: to decide which step to fix first, and to size the test (how many owners we need to detect a lift of this size). The first A/B test tells us the real effect for Evolve's owners, and that becomes the benchmark for every test after it.

**Step 1. Read from the brief, per 100 owners who start:** about 30 leave at the address step, 35 more leave at the contact step, and about 33 finish. The other 1–2 are lost at the easier questions.

**Step 2. Each step on its own.** The brief counts every drop-off out of the original 100, but each step only sees the owners who reached it:

| Step | Owners who reach it | Owners who leave | Kept by the step |
| --- | --- | --- | --- |
| Address | ~99 | 30 | ~70% |
| Contact | ~68 | 35 | **~49%** |

So the contact step is the weaker of the two: it loses about half the owners who reach it, even though "35% vs 30%" makes the steps sound similar. That's why most of the changes target it.

**Step 3. The improvement I assume for each step.** This part is judgment. Published form tests often claim much bigger wins, but a single solid change usually moves a step by roughly 10–25%, so I stayed in that range:

| Step | Main levers | Leave today | Leave with the changes |
| --- | --- | --- | --- |
| Address | Autocomplete, reason + privacy note, bedroom prefill | 30% | 22–26% |
| Contact | "Why we ask", summary of answers, intent-based copy, better validation | ~51% | 38–46% |

**Step 4. Multiply it through:**

- **Low end:** ~99 × 74% ≈ 73 get past the address step, about 72 reach contact, and 54% of them finish: **about 39 of 100.**
- **High end:** ~99 × 78% ≈ 77 get past the address step, about 76 reach contact, and 62% of them finish: **about 47 of 100.**

That's how ~33% becomes a planning range of roughly 39–47%, with ~40% as the number I'd plan the test around.

**Not included:** Variant C's hero should also raise the **start rate** (visitors who answer question 1). That's measured separately, so its effect isn't mixed into the completion estimate.

**How I'd validate:**
- A/B test each change behind a feature flag (the URL flags here stand in for that). Run the entry point (Test 1: control vs. C) and the "why we ask" copy (Test 2) as separate tests so results can be traced to a cause.
- **Primary metric:** RFI completion rate (step view → lead submitted), with step-level drop-off from the `rfi_step_view` events.
- **Guardrails for lead quality:** share of leads sales marks qualified (MQL rate), lead-to-signup rate, cost per MQL, and the share of invalid or fake phone numbers.
- Segment by channel and device. I'd expect Variant C to help social and mobile traffic most.
- Before starting, calculate the sample size from current traffic, using the hypothesis above (33% → ~40%) as the smallest lift worth detecting. Run full weeks so weekday and weekend owners are both included.
- When a test ends, replace the assumed improvement with the measured one and re-rank what to fix next.

**If testing didn't show improvement:**
- **Contact:** try making phone optional for owners who choose "No firm timeframe", or ask for email first and phone after the estimate is shown.
- **Address:** try asking for ZIP code only and collecting the full address on the sales call.
- **Diagnose before the next test:** field-level analytics (which field people leave on, error rates) and session recordings, plus a few owner interviews.
- **Bigger swing:** show a real earning estimate range before the contact step, if the data allows.
- **Look at the page, not just the form:** add a short "How it works" section that sets expectations (including that an advisor will reach out) and a "Who is Evolve" section with proof, so owners arrive at the contact step already knowing what happens next. Test it separately, measuring start rate, contact-step drop-off and qualified-lead rate. A follow-up test could repeat the first question at the end of "How it works", so owners can start right where they finish reading.

## 4. Assumptions to confirm with Evolve

- **Eligibility rules:** no private rooms in a home the owner lives in, no non-deeded timeshares, kitchen required (from Evolve's public "is my home a good fit" content). See `src/config/eligibility.ts`.
- **Data and services:** a property lookup can prefill bedrooms; a service-area check exists; owners can receive an earning estimate by email; advisors can take booked calls.
- **Revenue claim:** the hero's "18% more revenue than the market average" comes from Evolve's owner page; in production it needs the same methodology note Evolve shows there.
- **Lead score:** the weights are hypotheses to calibrate against historical lead-to-signup data with Sales Ops. See `src/config/scoring.ts`.

## 5. AI workflow

**How I used AI**

I used Claude across the whole loop: research, audit, design exploration, code and testing.

**Where it sped me up**


- **Research synthesis:** pulling together evidence on form drop-off, message match for search vs. social traffic, and explaining why fields are needed (Baymard, Nielsen Norman Group) in minutes instead of hours.
- **Auditing the live flow:** validating my initial findings and surfacing the real question order, that the contact step is already last, and that the landing page's CTAs point to three different form URLs.
- **Design exploration:** I generated and compared several hero variants and the full flow on a design canvas, then moved the winning direction into code.
- **Code and testing:** it framed the React app, the eligibility and scoring config, and the analytics layer, and clicked through every path (hot, nurture, ineligible, out of area, control) in a test browser on desktop and mobile.

**Where it slowed me down or needed correcting**

- **It made assumptions I had to catch.** It first put the address question first without knowing the live flow, and it invented its own property types. I had to steer it back to Evolve's real order and answer options.
- **Its first lift math was wrong.** It subtracted drop-offs that the brief measures against all starters. Pushing for a step-by-step explanation exposed the mistake, and the corrected version surfaced the most useful insight: the contact step loses about half of the owners who reach it.
- **Copy needed an honesty check.** I removed reassurances we couldn't guarantee ("No spam") and flagged the "free earning estimate" as an assumption to confirm.
- **Visual bugs only showed up in testing,** like the reviewer panel covering the form and a duplicated trust block on desktop.

**Takeaway:** AI made it realistic to go from research to a tested, deployed prototype in one loop. The value was in speed and breadth. The judgment calls (what to test, what to promise owners, when a number didn't add up) stayed with me.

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
