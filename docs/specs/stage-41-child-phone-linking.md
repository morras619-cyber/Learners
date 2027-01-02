# Stage 41: Children's own phones, linked with a code from the parent's phone

Status: **approved** (founder, 7 December 2026, with the proposals for all flags: this is Stage 41
and the world map moves to Stage 42); **built** (section 8) and approved (founder,
7 December 2026).

## 1. What the founder asked (7 December 2026)

> The parents and kids should have different apps meaning the parents work on their phones and
> kids on theirs. When the parents sign up, they get a barcode/code that the kid needs to enter in
> their phone to gain access or there could be the option of using it on one phone.

## 2. What happens today

- The parent logs in **on the phone the child will use** and taps "Set up this device for my
  children". From then on that phone shows the children's animals, and each child logs in with
  their PIN (2 hours at a time). The phone stores only a random token (`family_devices`).
- So the "one phone" option already works. What is missing: setting up a **child's own phone
  without the parent logging in on it**, and a separate "kids" app on the home screen.

## 3. What this stage builds

**On the parent's phone** (account page, "Children's phones"):

1. The parent taps **"Link a child's phone"** and picks which of their children may use that
   phone (one child for a child's own phone, or several for a shared tablet).
2. The app shows a **code of 10 letters and numbers** (for example `K7PXA-4QMRT`; 8 in the first plan, see section 8) **and a QR code**
   (the "barcode"). It works **once** and only for **10 minutes**.
3. The parent sees a list of linked phones ("Linked 7 December, used today, for Thandi") and can
   **remove** any of them at once (for a lost phone).

**On the child's phone** (the kids' start page, `/kids`):

1. Open Learners Kids, tap **"I have a code"**, and type the code, **or** point the phone's
   normal camera at the QR code, which opens the page with the code filled in. (We do not build
   a camera scanner, so the app never asks for camera permission.)
2. The phone is now linked: it shows only the children the parent picked. The child taps their
   animal and enters their PIN, as today.
3. The child's phone never shows parent pages, and never needs the parent's email or password.

**One phone for everyone** stays exactly as now ("Set up this device for my children").

**Two apps on the home screen:** Learners is still one website, but with **two front doors that
can each be added to the phone's home screen** as their own app: "Learners" (parents, starts at
the account page) and "Learners Kids" (starts at the children's animals). This is the cheap
installable-web-app route from open question 73; app-store apps can come later with the same
code.

## 4. Safety (CLAUDE.md rules)

- The code is random (about 50 bits), stored only as a hash, works once, ends after 10 minutes,
  and is refused after too many wrong tries (our existing rate limits). Codes are case-insensitive
  and leave out look-alike characters (0/O, 1/I/L).
- Using a code, linking and removing a phone go in the audit log.
- Every child screen still checks on the server that the child belongs to the linked phone's
  family **and** is one of the children picked for that phone. A test tries to reach another
  family's child, and a child not picked for the phone.
- No phone name, model, IP address or location is stored. The QR code is drawn by our own server
  (the `qrcode` library we already use), never by an outside service.
- **Database changes** (listed in `docs/data-inventory.md`): a `device_link_codes` table (parent,
  code hash, chosen children, expiry, used time; deleted a day after expiry) and a list of which
  children each linked phone may show. Deleting a child or the parent's account removes them.

## 5. What does not change

Children's PINs, practice, progress, the parent dashboard, data download and delete, and the
"one phone" set-up.

## 6. Parts

| Part  | What                                                                                                      |
| ----- | --------------------------------------------------------------------------------------------------------- |
| **a** | Database (codes, children per phone), the rules, data inventory, security and family tests                |
| **b** | Parent screens: link a phone (code and QR), list and remove phones                                        |
| **c** | Child's phone: "I have a code" page, QR link, showing only the picked children                            |
| **d** | Two home-screen apps (Learners and Learners Kids)                                                         |
| **e** | Browser test with two separate phones (parent and child), screenshots, docs, full CI, **report and stop** |

## 7. Flags (I will not decide these)

1. **Order.** The Stage 41 plan (world map) is also waiting for you. My proposal: build this
   first, because real families need it before the map, and call it Stage 41; the map moves to 42.
2. **How long a child stays logged in on their own phone.** Today: 2 hours, then the PIN again.
   My proposal: keep 2 hours (a lost phone or a sibling cannot use it for long); a longer time
   on a child's own phone is your choice.
3. **Children's own phones and the law.** A child of 7-12 with their own phone is common, but
   the privacy notice should say that children can use Learners on their own phone, linked by the
   parent. A line for the lawyer review (with the other lawyer items).
4. **Code by SMS or WhatsApp.** Not built: it needs paid services and phone numbers. The parent
   can read the code out or show the QR code.

## 8. As built

- **One change from the plan: the code has 10 characters, not 8** (for example `J6PBT-QUNKW`),
  about 50 bits. With 8 characters, keeping guessers out would have needed us to count tries per
  IP address, which we avoid storing. With 10, one limit shared by everyone (120 tries in 10
  minutes) is enough: guessing a live code is practically impossible. Most children will scan
  the QR code anyway. A side effect: if someone floods the app with wrong codes, real families
  may have to wait a few minutes to link a phone (they see "Please wait a few minutes").
- **Parent's phone** (`/account`, "Children's phones and tablets"): "Link a child's phone" ticks
  children and shows the code and QR code (`/account/phones/new`). The list of phones says
  "Linked" or "Set up", who each phone is for, when it was last used, and has "Remove".
  "Set up this device for my children" (one shared device) is unchanged. A parent can make at
  most 10 codes an hour.
- **Child's phone** (`/kids`): "I have a code / Ek het 'n kode" opens `/kids/link`, in English
  and Afrikaans (the child is not chosen yet). The QR code opens the same page with the code
  filled in; the code is used only when the child taps "Link this phone", so a link preview
  cannot use it up. A child still logged in on that phone is logged out first. A linked phone
  shows "Link with a new code" at the bottom, for a new link later.
- **Rules on the server** (`src/lib/phone-link.ts`, `src/lib/family-device.ts`): the code is
  stored as a hash, works once (even if two phones send it at the same moment), ends after 10
  minutes (the database refuses more than 30), and is deleted a day later. The children are
  checked when the code is made and again when it is used. A phone linked with a code shows only
  its children: if they are deleted, it shows nobody (it never falls back to all the parent's
  children). Removing a phone ends any child session on it at once.
- **Two home-screen apps:** parents' pages offer "Learners" (opens at the account page);
  children's pages offer "Learners Kids" (opens at "Who is learning?", stays on children's
  pages).
- **Data:** two new tables and one new field, in `docs/data-inventory.md`; the child's data
  download lists the linked phones that show the child (dates only); audit log entries
  "device.link_code_created" and "device.linked_with_code" (IDs only).
- **Tests:** `src/lib/phone-link.db.test.ts` (21 tests: the code, once only, 10 minutes, guessing
  limit, only the chosen children, another family's child, consent withdrawn, deleting a child
  or parent, tidying up, the database limit); a new check in `src/authorization.db.test.ts`;
  browser test `e2e/stage41.spec.ts` with **separate browsers for the parent's and the child's
  phones** (typed code, QR link, a used code, removing a phone, the two apps). Screenshots:
  `docs/screenshots/stage41-*.png`.
- **Not done:** the privacy notice line (flag 3) waits for the lawyer review (open question 81).
