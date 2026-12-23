# Launch costs and options: brief for the founder (December 2026)

Checked on **22 December 2026**. Research only: nothing was bought, signed up for or created.
**How these figures were checked:** the session's network blocked direct visits to every provider
site (payfast.io, paystack.com, aws.amazon.com, vercel.com, expo.dev). Every figure below comes
from search-engine extracts of the provider's own pages or from third-party guides. Anything marked
**to confirm** must be checked on the live page before you rely on it. Rand conversions use an
**assumed R18 = US$1**. Prices exclude VAT unless stated.

## 1. Hosting in South Africa (Next.js app + PostgreSQL)

| Option                                                                                                                                   | Data in SA?                                                                                                                                                                      | What you get                                                                                                                                                                                                                                                                                                                                                     | Realistic small-production month (app + DB with backups + staging)                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. AWS Cape Town (af-south-1)**: EC2 for the app + RDS PostgreSQL                                                                      | Yes                                                                                                                                                                              | Managed Postgres with automatic backups. RDS db.t4g.micro in Cape Town is about **US$0.021/hr, about US$15/month** (third-party price trackers; **to confirm**). **Lightsail is not offered in Cape Town** (regions added in June 2026 were Hong Kong, São Paulo and Spain).                                                                                     | **About US$50–90 (R900–1,600)**, estimate: small EC2 app server + RDS + storage/backups + a smaller staging copy. EC2 price **to confirm**. |
| **B. Vercel (functions pinned to Cape Town, `cpt1`) + AWS RDS Cape Town**                                                                | Database and server code run in SA. Vercel's build system, logs and global cache sit outside SA, so check which personal data passes through them (**to confirm with a lawyer**) | The easiest way to deploy Next.js. `cpt1` maps to AWS af-south-1. The `cpt1` regional page lists Active CPU at US$0.20/hr; regional pricing is **Pro plan only** (Pro seat price **to confirm**)                                                                                                                                                                 | **About US$60–110 (R1,100–2,000)**, estimate                                                                                                |
| **C. Local SA host (xneelo Cloud, Johannesburg; Afrihost)**: virtual servers running the app and Postgres yourself                       | Yes, priced in rand                                                                                                                                                              | xneelo Cloud bills by the hour in rand, from **about R73/month** for the smallest server before storage (review dated Aug 2026); floating IP R0.07/hr; network traffic free. Afrihost self-managed cloud from **R420–460/month** (third-party; **to confirm**). **No managed Postgres found:** backups, patching and monitoring are your job (or a contractor's) | **About R500–1,500**, estimate, plus someone's time to run it                                                                               |
| Azure South Africa North (App Service + Azure Database for PostgreSQL) / Google Cloud africa-south1 Johannesburg (Cloud Run + Cloud SQL) | Yes                                                                                                                                                                              | Both regions exist and are on the official price lists, but the SA rows did not show in search extracts                                                                                                                                                                                                                                                          | **To confirm** in each provider's pricing calculator                                                                                        |

Note: "Hetzner South Africa" became **xneelo** in 2019; Hetzner's own cloud has no SA region.
All options keep the code portable (plain Postgres, standard Next.js).

## 2. Payments (ZAR subscriptions)

| Provider                       | Card fee                                                                                                    | Monthly fee                                                                                                  | Recurring billing                                    | Notes                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **PayFast**                    | 3.2% + R2.00 card; Instant EFT 2.0% (min R2) (Oct 2026 guide; **to confirm**)                               | None reported                                                                                                | **Yes**, built in (subscriptions + tokenisation API) | Free sandbox (sandbox.payfast.co.za); payout fee **R8.70** each (FAQ); payout timing **to confirm** |
| **Paystack (owned by Stripe)** | **2.9% + R1** local (R1 waived under R10); international 3.1% + R1 (VAT basis inconsistent, **to confirm**) | None (no setup or maintenance fee)                                                                           | **Yes**, "automated subscriptions"                   | Free test mode; settlement timing **to confirm**                                                    |
| **Peach Payments**             | 2.95% + R1.50; recurring/non-3DS **3.50% + R1.50**                                                          | Tokenisation fee R200/month according to some sources, "no monthly fee" according to others (**to confirm**) | Tokenisation only; you build the billing logic       | Better suited to larger merchants                                                                   |
| **Yoco**                       | 2.95% online (from 2.55% on higher plan)                                                                    | None                                                                                                         | **No native subscriptions**                          | Better for once-off payments                                                                        |
| **Stripe**                     | Not directly available to SA businesses. Stripe sends SA merchants to Paystack                              | —                                                                                                            | —                                                    | —                                                                                                   |

**App stores (important):** Apple's "reader app" exemption covers magazines, books, music and video,
so a learning app does not qualify. The relaxed rules on linking to web checkout apply to the **US
storefront** (May 2025). In South Africa, a subscription sold _inside_ the iOS app must use Apple
in-app purchase. The usual approach is for parents to subscribe on the website and the app only
to sign in, with no buy buttons or payment links in the app. Whether Apple accepts this for our app
is **to confirm against guideline 3.1.3(b)** at App Review. Apple Small Business Programme:
**15%** commission (developers under US$1m a year). Google Play: **15%** on auto-renewing
subscriptions. South Africa is in Google's "user choice billing" group (alternative billing
reduces Google's fee by 4 points). The date the new Google fee table reaches SA is **to confirm**.

## 3. Transactional email (password reset, receipts)

| Service        | Free tier                                                  | Paid entry                                                        | Data location                                                 |
| -------------- | ---------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| **Amazon SES** | Free tier no longer clear after "pricing plans" (Jul 2026) | US$0.10 per 1,000 emails (US page; Cape Town rate **to confirm**) | **Available in Cape Town** (API only; no SMTP endpoint there) |
| Postmark       | 100 emails/month                                           | US$15/month for 10,000                                            | US/EU (**to confirm**)                                        |
| Resend         | 3,000/month (100/day)                                      | about US$20/month                                                 | US/EU (**to confirm**)                                        |
| Brevo          | 300/day, with a "Sent with Brevo" footer                   | **to confirm**                                                    | EU                                                            |
| Mailgun        | 100/day, 1-day logs                                        | **to confirm**                                                    | US/EU                                                         |

SES in Cape Town is the only option that keeps emails (which contain parent addresses) in SA.

## 4. App store and build accounts

Apple Developer Program: **US$99/year**, shown in rand at enrolment, no refunds. Google Play:
**US$25 once-off**. Expo EAS free plan: **15 Android + 15 iOS builds/month**, low-priority queue,
no overage charges; Starter **US$19/month**.

## 5. Monitoring (no trackers on children's pages)

**UptimeRobot free**: 50 monitors at 5-minute checks, commercial use allowed per its current terms.
Error tracking runs on the **server only** (no browser script): Sentry free plan has 5,000
errors/month for 1 user (Team about US$26–29/month, **to confirm**); **GlitchTip** can be
self-hosted free in SA, using the same tooling. Server logs: keep them on the SA host.

## 6. Legal review (estimate)

SA firms' published prices: website legal package (terms + POPIA privacy policy) **from R12,500
excl. VAT** (MJ Kotze Inc); POPIA data-handling policy R9,900, PAIA manual R4,500, consultation
R1,800 (Legalese). **Estimate R10,000–35,000** for reviewing our drafted privacy notice, terms and
children's consent. Children's consent and the cross-border questions push this towards the top of
the range.

## Recommended minimal stack and totals (estimate)

AWS Cape Town (EC2 + RDS Postgres, small staging) · PayFast or Paystack web checkout (website only)
· Amazon SES Cape Town · UptimeRobot free + self-hosted GlitchTip or server-side Sentry free ·
Expo free plan · Apple + Google developer accounts.

- **Monthly running cost:** about **R1,000–2,000** + payment fees (about 3–4% + R1–2 per
  subscription charge) + email (cents).
- **Year one:** about **R12,000–24,000 hosting** + about R1,800 Apple + about R450 Google (once-off)
  - **R10,000–35,000 legal** ≈ **R25,000–60,000** before payment fees.

## Decisions for you

1. **Hosting:** AWS Cape Town (managed, recommended), Vercel + AWS (easiest, some data leaves SA), or xneelo (rand, cheapest, needs hands-on running).
2. **Payment provider:** PayFast (built-in subscriptions, SA-native) or Paystack (lower fees, Stripe-backed). Both need business registration and bank details from you.
3. **App-store selling model:** web-only subscription with sign-in-only apps (keeps about 15% more per subscriber, App Review risk), or add Apple/Google in-app purchase.
4. **Subscription price in ZAR** (sets whether fees of R1–2 + about 3% matter).
5. **Which lawyer** and budget for the POPIA/children's consent review (R10k–35k estimate).
6. **Authorise the developer accounts** (Apple US$99/yr, Google US$25) and when.

## Sources (all checked 22 Dec 2026 through search extracts, not live page visits)

AWS RDS Cape Town price: https://sparecores.com/database/aws/db.t4g.micro · https://www.bytebase.com/dbcost/rds/instance/db.t4g.micro/ ·
Lightsail regions: https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-regions-and-availability-zones-in-amazon-lightsail.html · https://aws.amazon.com/about-aws/whats-new/2026/06/amazon-lightsail-aws-regions/ ·
Vercel cpt1: https://vercel.com/docs/regions · https://vercel.com/docs/pricing/regional-pricing/cpt1 ·
xneelo: https://xneelo.co.za/help-centre/cloud/pricing-in-xneelo-cloud · https://www.itechguides.com/7-best-south-africa-cloud-hosting-services-in-2026/ ·
Afrihost: https://www.afrihost.com/cloud-hosting ·
Azure: https://azure.microsoft.com/en-gb/pricing/details/postgresql/flexible-server/ · GCP: https://cloud.google.com/sql/pricing ·
PayFast: https://payfast.io/fees · https://smesouthafrica.co.za/brands/payfast/payfast-2/ · https://payfast.io/faq/ · https://payfast.io/subscriptions/ ·
Paystack: https://paystack.com/za/pricing · https://support.paystack.com/hc/en-us/articles/360009881920 ·
Peach: https://www.peachpayments.com/fees?country=za · https://mctaba.com/learn/payments/south-africa/gateways/peach-payments ·
Yoco: https://www.yoco.com/za/gateway · Stripe/Paystack: https://www.lilachbullock.com/stripe-in-south-africa/ ·
Apple: https://developer.apple.com/support/reader-apps · https://developer.apple.com/app-store/review/guidelines/ · https://developer.apple.com/app-store/small-business-program/ · https://developer.apple.com/support/enrollment/ · https://www.iclarified.com/97192/apple-updates-app-store-rules-to-allow-external-purchase-links-in-us ·
Google Play: https://support.google.com/googleplay/android-developer/answer/112622 · https://support.google.com/googleplay/android-developer/answer/13821247 · https://support.google.com/googleplay/android-developer/answer/6112435 · https://android-developers.googleblog.com/2026/06/play-expanded-billing.html ·
Email: https://aws.amazon.com/ses/pricing/ · https://docs.aws.amazon.com/general/latest/gr/ses.html · https://aws.amazon.com/about-aws/whats-new/2026/07/amazon-ses-pricing-plans/ · https://postmarkapp.com/pricing · https://hackceleration.com/labs/free/transactional-email ·
Expo: https://expo.dev/pricing · https://docs.expo.dev/billing/plans/ ·
Monitoring: https://uptimerobot.com/pricing/ · https://help.uptimerobot.com/en/articles/11604710-who-should-use-uptimerobot-s-free-plan · https://sentry.io/pricing/ ·
Legal: https://mjkinc.co.za/website-legal-package · https://smesouthafrica.co.za/brands/legalese/legalese-2/
