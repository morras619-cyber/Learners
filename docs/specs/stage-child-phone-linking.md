# Children's own phones: link with a code from the parent's phone

Status: **plan, waiting for the founder's approval.** Nothing is built yet. Stage number to be
chosen by the founder (flag 1).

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
2. The app shows a **code of 8 letters and numbers** (for example `K7PX-4QMR`) **and a QR code**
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

- The code is random (about 40 bits), stored only as a hash, works once, ends after 10 minutes,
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
