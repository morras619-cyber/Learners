# Decision pack: South African hosting and email

**Status: for the founder to decide. Nothing has been bought or signed up for.**
Prices were looked up on 3 December 2026. Some come from price-comparison sites, not the
providers themselves, so confirm on the provider's own price page or calculator before
committing. Dollar prices are converted at roughly R18 = $1 (check the day's rate). Cloud
prices usually exclude VAT.

## What the app needs

- One small web server running the Next.js app (`npm run build`, then `npm run start`).
- One PostgreSQL database (version 16 or later). It must be in South Africa before any real
  family data exists (see CLAUDE.md, "South Africa first").
- Automatic daily database backups, kept in South Africa, with a retention period the lawyer
  agrees (open question 2).
- An email service for sign-up confirmation, password reset and (later) the weekly summary.
  The app sends through standard SMTP, so most providers work without code changes.
- Expected size at launch: tiny. A few hundred families fit on the smallest plans below.

The code uses only plain PostgreSQL and standard Next.js, so any option below works and we can
move later.

## Hosting options

| Option                                                   | Where                                          | Rough monthly cost (smallest useful size)                                                                                                                                                | Who looks after the server                                            | Notes                                                                                                                                                                                                  |
| -------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A. AWS Cape Town** (`af-south-1`)                      | Cape Town                                      | Database (RDS PostgreSQL, db.t4g.micro) about $15 + storage about $3; app server (small EC2) about $10-15. **About $30-35 (R550-650)**                                                   | AWS runs the database, backups and updates; we run the app server     | Database price about $0.021/hour single-zone, roughly double for a standby copy in a second zone. Very widely used; plenty of help available. AWS bills in dollars.                                    |
| **B. Microsoft Azure Johannesburg** (South Africa North) | Johannesburg                                   | Database (PostgreSQL Flexible Server, B1ms) about $16 + storage; app (App Service, small plan) price not confirmed. **About $30-45 (R550-800)**                                          | Azure runs the database and the app platform                          | Comparison sites list B1ms at about $0.0215/hour in South Africa North and mark that size as due for retirement, so check what replaces it.                                                            |
| **C. Google Cloud Johannesburg** (`africa-south1`)       | Johannesburg                                   | Not confirmed: Google's pages list Johannesburg for Cloud Run (app) and Cloud SQL (database), but the search did not show the rand/dollar amounts. Use Google's calculator.              | Google runs both                                                      | Cloud Run can scale down to nothing when nobody uses the app, which is cheap while small.                                                                                                              |
| **D. South African VPS** (one rented server)             | Johannesburg (e.g. Teraco Isando) or Cape Town | **About R130-R310** per month for an entry server; for example Domains.co.za from about R209, EliteHost from about R129, HostAfrica from about R130 (prices include VAT per their sites) | **Us.** We install updates, run the database, set up and test backups | Cheapest and South African-owned, billed in rand. But a solo, non-developer founder would be responsible for security updates and backups. We could run app and database together with Docker Compose. |
| **E. Vercel (today's test link)**                        | Global, US company                             | Hobby plan is free but not for commercial use; Pro is per team member per month                                                                                                          | Vercel                                                                | Vercel can run the app's code in a Cape Town region, but it has no South African database, and the company processes data in other countries. Keep it for made-up data and screenshots only.           |

### Claude's suggestion (your decision)

Option **A (AWS Cape Town)** or **B (Azure Johannesburg)** for launch, because the provider
runs the database, takes backups and applies security fixes, which matters most for a solo
founder handling children's data. Expect roughly **R550-R800 a month** at launch size. Option
D is a third of the price but moves the security and backup work onto you or a paid helper.

Questions to answer before choosing:

1. Do you prefer paying in rand (D) or dollars (A, B, C)?
2. Will anyone else help run the servers? If not, avoid D.
3. Does the lawyer need the provider's data-processing agreement (an "operator" agreement under
   POPIA) before signing? All of A, B and C publish one; check for D.

## Email options

Expected volume is small: roughly 3-5 emails per family per month (confirmation, password
resets, later a weekly summary). 1,000 families is about 5,000 emails a month.

| Option                                                        | Where the email is processed | Rough cost                                                                                                                                                         | Notes                                                                                                                                                                 |
| ------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Amazon SES, Cape Town**                                     | Cape Town                    | About $0.10 per 1,000 emails on pay-as-you-go (AWS list price); new accounts may default to a plan at about $0.16 per 1,000. **Under R20 a month** at 5,000 emails | **Cape Town has no SMTP connection**, only the API. Using it needs a small code change in `src/lib/mail.ts` (about one file). Good fit if we choose hosting option A. |
| **Amazon SES, another region**                                | Outside South Africa         | Same price                                                                                                                                                         | Works with today's code (SMTP), but parent email addresses and email contents leave South Africa. Lawyer to confirm this is acceptable.                               |
| **The SA host's own email**                                   | South Africa                 | Often included with a VPS or domain package                                                                                                                        | Usually SMTP, so no code change. Delivery to Gmail and similar can be less reliable than a dedicated service; check limits per hour.                                  |
| **A dedicated email company** (e.g. Brevo, Postmark, Mailgun) | Usually EU or US             | Most have a free or cheap small plan (not confirmed in this search)                                                                                                | SMTP, no code change. Data leaves South Africa: lawyer to confirm.                                                                                                    |

### Claude's suggestion (your decision)

If you choose AWS for hosting, use **Amazon SES in Cape Town** and let me make the small code
change to send through its API. Otherwise, use the hosting provider's own South African email,
and keep a dedicated service as a fall-back.

## Founder decision, 8 December 2026: no paid email for reminders or summaries

Nothing is sent by email that would cost money. Reminders, the "ready for the test" card and
parent notes reach families as **notifications from the app on their phone** (web push from the
home-screen apps added in Stage 41), not by email. The weekly summary email above is dropped.

Still open: sign-up confirmation and password reset need some email. The free options are the
SA host's own email (often included in the hosting package) or a provider's free tier; to be
chosen with the hosting decision. Phone notifications: see open question 83.

## What happens after you decide

1. You create the account(s) and add a payment method (I can't do that for you).
2. I write the step-by-step set-up in `docs/deployment.md`, including the environment
   variables the server needs (`.env.example` already lists them).
3. We test with made-up data first, then switch on real sign-ups.

## Sources

- AWS RDS db.t4g.micro prices: https://sparecores.com/database/aws/db.t4g.micro,
  https://www.bytebase.com/dbcost/rds/instance/db.t4g.micro/
- Azure B1ms prices: https://sparecores.com/database/azure/Standard_B1ms,
  https://azure.microsoft.com/en-us/pricing/details/postgresql/flexible-server/
- Google Cloud: https://cloud.google.com/sql/pricing, https://cloud.google.com/run/pricing
- South African VPS prices: https://www.domains.co.za/vps-hosting,
  https://www.qwabi.co.za/blog/vps-hosting-providers-south-africa
- Amazon SES: https://aws.amazon.com/ses/pricing/,
  https://docs.aws.amazon.com/general/latest/gr/ses.html (no SMTP in Cape Town)
