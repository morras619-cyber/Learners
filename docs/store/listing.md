# App-store listing (DRAFT)

**Status: DRAFT, not submitted.** Written 22 December 2026 after the founder's brand decision
("Wraggies is our final, approved brand name, with the tagline 'Nou verstaan ek!'"). Nothing here
is published. Before any store submission the founder checks every line, and the items under
"To decide before submitting" are answered.

Rules for this text: say only what the app does today. No claims of teacher or Department of
Basic Education approval, no claims of proven results, no "best" or "number one". The tagline
"Nou verstaan ek!" stays in Afrikaans in both languages; it is a brand line, not translated.

## Names

| Store field          | Parents' app     | Children's app (home-screen app) |
| -------------------- | ---------------- | -------------------------------- |
| App name             | Wraggies         | Wraggies Kids                    |
| Subtitle (EN and AF) | Nou verstaan ek! | Nou verstaan ek!                 |

Today "Wraggies Kids" is the children's home-screen web app (`/kids`); the native app in
`mobile/` is listed as "Wraggies". Whether the stores get one app or two is an open decision.

## English

**Short description (max 80 characters)**

> CAPS practice for Grades 1-7 in English and Afrikaans, with reports for parents.

**Long description**

> Wraggies - Nou verstaan ek!
>
> Wraggies helps South African children in Grades 1 to 7 practise their schoolwork at home,
> following the CAPS curriculum and the Department of Basic Education's Annual Teaching Plans.
>
> For children
>
> - Practice questions, short lessons and check-ups in their own grade's subjects.
> - When an answer is wrong, Wraggies shows how to work it out, step by step.
> - Learn in English or Afrikaans.
> - A friendly animal buddy, stars for effort and dress-up items. Nothing to buy.
>
> For parents
>
> - Set up each child with a nickname, grade and PIN. Children need no email or password.
> - See what your child practised and what Wraggies has noticed so far, in plain words. When
>   there is too little to go on, Wraggies says so.
> - Add tests to a calendar and get a simple study plan.
> - Download or delete your child's data at any time.
>
> Wraggies works alongside your child's teacher; it does not replace them. It is not a product
> of the Department of Basic Education. Much of the content is still being checked by
> teachers and is marked as a prototype in the app.

**Keywords (comma-separated, max 100 characters)**

> CAPS,homework,maths,practice,Grade 1,Grade 7,Afrikaans,English,South Africa,primary school

## Afrikaans

**Kort beskrywing (maks. 80 karakters)**

> KABV-oefening vir Graad 1-7 in Afrikaans en Engels, met verslae vir ouers.

**Lang beskrywing**

> Wraggies - Nou verstaan ek!
>
> Wraggies help Suid-Afrikaanse kinders in Graad 1 tot 7 om hul skoolwerk tuis te oefen, volgens
> die KABV-kurrikulum en die Departement van Basiese Onderwys se jaarlikse onderrigplanne.
>
> Vir kinders
>
> - Oefenvrae, kort lesse en toetsies in hul eie graad se vakke.
> - As 'n antwoord verkeerd is, wys Wraggies stap vir stap hoe om dit uit te werk.
> - Leer in Afrikaans of Engels.
> - 'n Vriendelike dieremaatjie, sterre vir moeite en aantrekgoed. Niks om te koop nie.
>
> Vir ouers
>
> - Stel elke kind op met 'n bynaam, graad en PIN. Kinders het geen e-pos of wagwoord nodig nie.
> - Sien wat jou kind geoefen het en wat Wraggies tot dusver opgemerk het, in gewone woorde. As
>   daar te min is om op te gaan, sê Wraggies so.
> - Sit toetse op 'n kalender en kry 'n eenvoudige studieplan.
> - Laai jou kind se data enige tyd af of vee dit uit.
>
> Wraggies werk saam met jou kind se onderwyser; dit vervang hulle nie. Dit is nie 'n produk van
> die Departement van Basiese Onderwys nie. Baie van die inhoud word nog deur onderwysers
> nagegaan en word in die toep as 'n prototipe gemerk.

**Sleutelwoorde**

> KABV,CAPS,huiswerk,wiskunde,oefen,Graad 1,Graad 7,Afrikaans,Engels,Suid-Afrika,laerskool

The Afrikaans text needs a check by a first-language Afrikaans speaker before use.

## Privacy-label notes (from `docs/data-inventory.md`)

For the Apple privacy label, the Google Play Data safety form and the "made for families" /
children's sections. These are notes for the founder and a POPIA-experienced lawyer, not
answers to submit as-is.

- **No tracking, no ads, no third-party analytics or SDKs.** No external fonts or scripts.
  Data is not sold or shared for advertising.
- **Parent data:** email address (sign-in, confirmation, account notices); password stored only
  as a one-way hash. Admins only: two-step login secret, encrypted.
- **Child data (children's data, collected with recorded parental consent):** nickname, grade,
  built-in avatar, PIN (one-way hash only), learning language, chosen subjects, and learning
  activity (answers, progress, XP, practice tests, calendar events the parent adds). No surname,
  photo, date of birth, ID number, address, school, phone or email for children. Children
  cannot contact other people; no public profiles or leaderboards.
- **Device data:** random device and session tokens in cookies; no device name, model or
  browser. Optional push notifications use the phone's own push service (Google, Apple or
  Mozilla); lock-screen text never shows the child's nickname.
- **Security data:** an audit log with random IDs only; rate-limit records hold IP addresses
  for a short time to slow password guessing.
- **Purchases:** none in the app. No purchasable currency or loot boxes.
- **Parents' rights:** download a child's data as a file; delete a child or the whole account
  (data is deleted, not hidden; what is kept is listed in the data inventory).
- **Data location:** before any real family uses the app, the live app and database will be
  hosted in South Africa (project rule). Today only made-up data is used on hosted links.

## To decide before submitting

- One store app or two ("Wraggies" and "Wraggies Kids"); which store categories (Education;
  Google Play "Teacher Approved" is not claimed).
- Age rating and the children's / families programme answers (lawyer).
- Retention periods (lawyer, data-inventory open question 2) and the final Privacy Notice and
  Terms (both still drafts).
- Developer / business legal name, support email and privacy-policy URL.
- Screenshots: from the approved visual standard, made-up data only.
- Store icon: the existing approved app icon (lion head, `public/icon-512.png`); no new artwork.
