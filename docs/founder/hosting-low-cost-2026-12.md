# Low-cost hosting: brief for the founder (December 2026)

Research only, checked on **22 December 2026**. Nothing was bought, signed up for, migrated or changed.
The network blocked direct visits to neon.com, vercel.com and developers.cloudflare.com, so the figures come from
**search-engine extracts of the providers' own pages**. Anything marked **to confirm** should be checked on the live
page. Rand figures assume **R18 = US$1**, exclude VAT, and are **estimates**.

## The short answer

**R0–R150/month is realistic up to about 10–20 paying families** with Neon (pay-per-use database) plus Cloudflare
Workers at **US$5/month**. **Vercel Pro has a fixed floor of US$20/month (about R360).** Vercel's free Hobby plan is
**"non-commercial personal use only"**, so it cannot be used once anyone pays.

## What each provider offers

|                                     | Free plan                                                                                                                                                                                             | Cheapest paid plan                                                                                                                       | Restore window                                                                         | Spending protection                                                                                                             |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Neon** (database)                 | 100 CU-hours a month, 0.5–1 GB storage (pages disagree), 5 GB transfer, sleeps after 5 min idle. At a limit it **pauses until next month**. Commercial use: no ban found, **to confirm** in the Terms | **Launch**: no monthly minimum; **US$0.106 per CU-hour**, **US$0.35 per GB-month**                                                       | Free **6 hours**; Launch **up to 7 days** (US$0.20/GB-month of history); Scale 30 days | Spending alerts at 80% and 100%. A Dec 2026 changelog says limits can now **suspend** the database (pages conflict, to confirm) |
| **Cloudflare Workers** (app server) | 100,000 requests/day, **10 ms CPU per request**, ~3 MB app size. Over the limit, requests fail and nothing is billed. Commercial use **to confirm**                                                   | **US$5/month**: 10M requests + 30M CPU-ms included, then US$0.30 per million requests and US$0.02 per million CPU-ms; ~10 MB app size    | n/a                                                                                    | **Hard Workers spending limit** plus budget alerts. A limit "does not guarantee" a maximum invoice                              |
| **Vercel** (current preview)        | Hobby: **non-commercial only**; can be paused when over its limits                                                                                                                                    | **Pro: US$20/seat/month incl. US$20 usage credit**; 1 TB data transfer, then from US$0.15/GB ("Flat Rate CDN" may now apply, to confirm) | n/a                                                                                    | Spend Management **pauses projects** at an amount you set (default alert is US$200: lower it)                                   |

## Can Cloudflare Workers run our app? Probably, but the effort is **medium to large**

The OpenNext adapter supports the App Router, server actions and image optimisation (through Cloudflare Images). Prisma
works through Hyperdrive with the `pg` adapter we already use (free: 100,000 queries/day). We have no `proxy.ts`, which
avoids a known gap. Unconfirmed: Next.js 16 "cache components" (we use them). Cloudflare is also promoting **vinext**,
which is younger and riskier. Code changes needed: (1) password/PIN hashing uses `@node-rs/argon2`, native code that **will
not run on Workers**, so it needs a WebAssembly version that still accepts existing hashes; (2) email via nodemailer (SMTP)
must move to a web API; (3) two pages read files from disk while running (`kids/world/pizza`, `exams/help-tonight`);
(4) the built server is about 65 MB before compression and **may not fit even the paid 10 MB limit**, which is the biggest
unknown. Free-plan CPU (10 ms) is too tight for page rendering, so plan on **Workers Paid**. Estimate: 3–6 developer-days
plus testing. **A one-day trial build (no deploy, no cost) would answer the size question first.**

## Experience and risk

1. **Speed for SA users.** Neon has **no Africa region**. The nearest are London and Frankfurt, about **150–190 ms** round trip
   from Johannesburg (Cape Town to London ~150 ms). Graphics and pages: Cloudflare serves them from Johannesburg, Cape Town and
   Durban; Vercel has a Cape Town PoP (cached files). **The gap between app server and database matters most**, because one tap
   on a server action runs 3–6 queries. Put the server beside the database (Vercel `lhr1`/`fra1`; Cloudflare Smart Placement
   **to confirm**): a tap then costs one sea crossing (~0.2 s). A Cape Town server with a London database costs 0.5–1 s per tap.
2. **Database wake-up.** After 5 idle minutes Neon sleeps; waking takes **about 0.5 s, up to a few seconds**. Only the first child
   after a quiet spell waits. Free cannot switch sleeping off; Launch can, but staying always on costs **about R350/month**.
   Keep sleeping on until families notice a delay.
3. **Graphics bandwidth (measured).** The website's `public/` folder is **0.9 MB** (33 WebP characters of ~30 KB each). The mobile
   app's `assets/` is 96 MB, but **70 MB are mascot source PNGs (2–3 MB each) that the app does not use**. The app bundles about
   **24 MB** of images inside itself (30 optimised mascots, stories, worlds), so **graphics cost no server bandwidth**. Website
   estimate: first visit ~1–2 MB, return session ~0.5–1 MB (pages and data). That is about **35 MB per family per month**, or
   **35 GB at 1,000 families**, which is free on Cloudflare and within Vercel Pro's 1 TB. **Already done:** WebP images; Next.js
   marks its own JS/CSS files as cached for a year; fonts are self-hosted; the mobile API sends `no-store` (correct for child data).
   **To do (small):** add a long-lived `immutable` cache header for `/characters` and `/mascot` with version numbers in the file
   names; offer AVIF and sized variants if 3D renders reach the web; convert the 37 app PNGs to WebP; keep the source PNGs out of
   the app build.
4. **Surprise bills and attacks.** Cloudflare: unmetered DDoS protection, free managed firewall rules and one rate-limit rule on
   the free plan, plus the hard spending limit. Vercel: DDoS protection on all plans, blocked traffic is not billed, free "Attack
   Mode"; Pro WAF rate limiting is charged by use. Neon: floods that pass the app keep the database awake; cap autoscaling at **1
   CU** (worst case about R1,400 if busy all month) and set a spending limit. Keep our database rate limiter. **Point the uptime
   monitor at a page that does not touch the database**, otherwise it keeps Neon awake 24/7 (~R350/month).
5. **Backup and recovery.** Neon Free's **6-hour** window is too short for family data. Launch gives **7 days** for cents. A free
   **nightly encrypted `pg_dump` to Cloudflare R2** (10 GB free, no download fees, run by a scheduled GitHub job) gives 30+ days of
   daily copies outside Neon. Alone it can lose up to a day; with Launch's 7-day window the gap closes. Test a restore every quarter.

## Usage assumptions and monthly costs (rand, estimates)

Per family: 1.5 children, 4–5 days a week, 15–20 min, ~90 server requests a session, parent dashboard 3 times a week. This
gives **3,000–5,000 requests a month** and about **0.75 MB of new database rows** (an answer row ≈1 KB), on top of ~0.3 GB of
curriculum content (to confirm). Neon is awake from ~1.5 h/day (2 families) to ~18 h/day (1,000 families).

| Paying families                   | 0        | 2        | 10       | 50        | 100        | 1,000        |
| --------------------------------- | -------- | -------- | -------- | --------- | ---------- | ------------ |
| Web bandwidth per month           | ~0       | 0.1 GB   | 0.4 GB   | 2 GB      | 4 GB       | 35 GB        |
| Neon Launch (CU-hours / cost)     | 10 / R20 | 11 / R30 | 30 / R65 | 75 / R160 | 120 / R250 | 320 / R700   |
| **A. Vercel Pro + Neon Launch**   | R380     | R390     | R425     | R520      | R610       | R1,060–1,420 |
| per family                        | –        | R195     | R43      | R10       | R6         | R1.10–1.40   |
| **B. Workers Paid + Neon Launch** | R110     | R120     | R155     | R250      | R340       | ~R850        |
| per family                        | –        | R60      | R16      | R5        | R3.40      | R0.85        |
| **C. Workers Paid + Neon Free**   | R90      | R90      | R90      | R90*      | –          | –            |

\*Neon Free runs out of compute or storage at about 30–100 families, keeps only 6 hours of history and pauses at its limit:
**testing only, never real families.** Bandwidth costs R0 in every setup at these volumes. Email (Resend free 100/day, Brevo
free 300/day, Amazon SES ~US$0.10 per 1,000) and UptimeRobot free add **R0–R10**. Payment fees are separate.

## POPIA and cross-border hosting (not legal advice; a lawyer must confirm)

- **Section 72** allows transfers abroad if (a) the recipient is bound by a law, binding corporate rules or an agreement giving adequate protection similar to POPIA; (b) the person consents; (c)–(d) the transfer is needed for a contract with them or in their interest; or (e) it benefits them and consent is impracticable.
- **Children:** sections 34–35 need a parent's consent (we record it). **Section 57(1)(d)** needs the **Information Regulator's prior authorisation** to send children's information to a country without adequate protection (wording **to confirm**). The EU/UK under GDPR may count as adequate, but this is untested: **the key lawyer question.**
- Neon (DPA in its terms, EU standard contractual clauses, subprocessor list; now part of Databricks), Cloudflare (customer DPA with EU clauses) and Vercel (DPA for Pro/Enterprise) all offer DPAs. **None mentions POPIA**; ask each for an SA addendum.
- **Our rule is stricter than POPIA.** CLAUDE.md requires SA hosting before real family data exists. POPIA does not. Keeping the rule means AWS/Azure/Google in SA or xneelo (R500–1,600/month in the earlier brief). **This is your decision, with a lawyer.**

## Recommendation

Keep Neon in **London** (closest to SA). Choose **B: Cloudflare Workers Paid + Neon Launch** if the one-day trial build fits.
Otherwise stay on **Vercel Pro (about R380/month until ~50 families)**, with functions in `lhr1`. Use free plans with made-up
data only until the first family pays. Either way: nightly R2 backup, spending limits, a database-free uptime check, and app
cache headers. **Upgrade triggers:** Neon Launch at the **first paying family** (7-day restore); turn off sleeping if families
report slow first loads; raise the 1 CU cap when afternoon pages slow (~200+ families); Workers/Vercel usage charges start
around 500–1,000 families (under R2 a family). Revisit SA hosting at ~100+ families (R1,000+ revenue headroom) or if the lawyer requires it.

## Decisions for you

1. **SA-hosting rule:** keep it (about R500–1,600/month from day one) or change it to "EU/UK hosting + DPAs + lawyer sign-off".
2. Add **sections 72 and 57** for children's data to the lawyer's brief.
3. Approve a **one-day Cloudflare trial build** (no deploy), or stay on Vercel.
4. Approve **Neon Launch**, the R2 nightly backup and spending limits when the first family pays.

## Sources (via search extracts, checked 22 Dec 2026)

Neon: https://neon.com/pricing · https://neon.com/docs/introduction/plans · https://neon.com/faqs/free-plan-limits-and-quotas · https://neon.com/faqs/postgres-services-no-minimum-charge · https://neon.com/faqs/managed-postgres-providers-point-in-time-recovery · https://neon.com/docs/introduction/regions · https://neon.com/docs/introduction/scale-to-zero · https://neon.com/docs/guides/scale-to-zero-guide · https://neon.com/blog/cold-starts-just-got-hot · https://neon.com/docs/introduction/spending-notifications · https://neon.com/docs/changelog/2026-12-18 · https://neon.com/dpa · https://neon.com/subprocessors
Cloudflare: https://developers.cloudflare.com/workers/platform/pricing/ · https://developers.cloudflare.com/workers/platform/limits/ · https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/ · https://blog.cloudflare.com/vinext-nextjs-on-vite/ · https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/prisma-orm/ · https://developers.cloudflare.com/hyperdrive/platform/pricing/ · https://developers.cloudflare.com/billing/manage/spend-management/ · https://developers.cloudflare.com/billing/manage/budget-alerts/ · https://developers.cloudflare.com/r2/pricing/ · https://www.cloudflare.com/personal/ · https://blog.cloudflare.com/cape-town-south-africa/ · https://www.cloudflare.com/cloudflare-customer-dpa/ · Prisma: https://www.prisma.io/docs/guides/cloudflare-workers
Vercel: https://vercel.com/docs/limits/fair-use-guidelines · https://vercel.com/docs/plans/hobby · https://vercel.com/docs/plans/pro-plan · https://vercel.com/pricing · https://vercel.com/blog/introducing-flat-rate-cdn · https://vercel.com/docs/regions · https://vercel.com/changelog/cape-town-south-africa-is-now-available-on-the-edge-network · https://vercel.com/docs/pricing/regional-pricing/cpt1 · https://vercel.com/docs/vercel-firewall/ddos-mitigation · https://vercel.com/docs/attack-challenge-mode · https://vercel.com/legal/dpa
Latency: https://hatsnet.io/docs/network/latency/pairs/jnb-fra-rtt.md · https://hatsnet.io/docs/network/latency/pairs/jnb-lon-rtt.md · https://vander.host/?p=1668
Email: https://resend.com/pricing · https://www.brevo.com/features/email-api/ · https://aws.amazon.com/ses/pricing/
POPIA: https://source.acts.co.za/protection-of-personal-information-act-2013/72__transfers_of_personal_info.php · https://popia.co.za/protection-of-personal-information-act-popia/chapter-9/ · https://www.michalsons.com/focus-areas/privacy-and-data-protection/transfers-of-personal-information-outside-south-africa · https://cms.law/en/zaf/legal-updates/Managing-cross-border-data-transfers
Measured locally in /home/user/learners-cra5a (read-only): `public/`, `mobile/assets/`, `mobile/*.js` image requires, `next.config.ts`, `src/lib/mobile-api.ts`, `.next/server` size.
