import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner, LegalSection, Page, ToComplete } from "@/components/ui";
import { PRIVACY_NOTICE_VERSION } from "@/legal/versions";

export const metadata: Metadata = { title: "Privacy Notice (draft) - Learners" };

/**
 * DRAFT Privacy Notice, written from what the code stores and does (docs/data-inventory.md).
 * Keep the draft banner until a POPIA-experienced lawyer approves the text. Whenever this text
 * changes, change PRIVACY_NOTICE_VERSION (src/legal/versions.ts): parents are then asked to
 * agree again. Never promise anything here that the app does not do.
 */
export default function PrivacyPage() {
  return (
    <Page title="Privacy Notice">
      <DraftLegalBanner />
      <p className="text-sm text-zinc-600">Version: {PRIVACY_NOTICE_VERSION}</p>
      <div className="flex flex-col gap-6 text-base leading-relaxed">
        <p>
          Learners helps children in Grades 1 to 7 practise their schoolwork, following the South
          African curriculum (CAPS). Parents and guardians create the account and add their
          children. This notice explains, in plain words, what personal information we keep, why,
          who can see it, and your rights under the Protection of Personal Information Act (POPIA).
        </p>

        <LegalSection title="1. Who we are">
          <p>
            Learners is run by{" "}
            <ToComplete>legal name and registration number of the business</ToComplete>, the
            &quot;responsible party&quot; under POPIA. Our Information Officer is{" "}
            <ToComplete>name</ToComplete>. Contact: <ToComplete>privacy email address</ToComplete>.
          </p>
        </LegalSection>

        <LegalSection title="2. What we keep about you (the parent)">
          <ul className="list-disc pl-6">
            <li>
              Your email address: to log in, confirm your account and send you account emails.
            </li>
            <li>
              Your password, stored only in a scrambled one-way form. Nobody at Learners can read
              it.
            </li>
            <li>
              Proof that you agreed to these documents: which version, when, and whether you later
              withdrew.
            </li>
            <li>
              Your log-in sessions (kept for up to 7 days). We do not store your IP address or
              browser details with them.
            </li>
            <li>
              A security record of important actions (for example log-ins, consent, password resets,
              downloads and deletions). It holds random ID numbers, never your email, password or
              your child&apos;s answers.
            </li>
            <li>
              To slow down password guessing, a short-lived counter per visitor that includes the IP
              address. These counters are deleted automatically within about a day.
            </li>
            <li>
              If you ask to reset your password: a one-time link, stored only in scrambled form,
              which works once and for 1 hour.
            </li>
            <li>
              If you switch on phone notifications: your notification choices and your phone&apos;s
              delivery address for notifications (see section 6).
            </li>
          </ul>
          <p>We do not ask for or store your name, ID number, phone number or address.</p>
        </LegalSection>

        <LegalSection title="3. What we keep about your child">
          <p>
            Children do not have an email address or password. A child&apos;s profile holds only:
          </p>
          <ul className="list-disc pl-6">
            <li>a nickname, grade and a picture chosen from our own built-in pictures;</li>
            <li>
              a PIN, stored only in scrambled form, so brothers and sisters use their own profile;
            </li>
            <li>
              the learning language, home language subject and (Grade 7) chosen arts subjects, which
              you choose;
            </li>
            <li>
              cosmetic choices (the hat and background for their animal), and which of their
              subjects they tapped as &quot;enjoy&quot; or &quot;feels hard&quot; on the welcome
              screen.
            </li>
          </ul>
          <p>While your child uses Learners, we keep their learning activity:</p>
          <ul className="list-disc pl-6">
            <li>
              the questions shown and the answers given (numbers, the options tapped, a single
              spelled word, and in practice tests for Grades 4 to 7 short typed answers), whether
              they were right, and how long they took;
            </li>
            <li>
              progress, stars and stickers earned, daily missions, check-ups and teaching steps, and
              what the app worked out about which skills are secure and which need more practice;
            </li>
            <li>
              what you add for your child: school-test dates and other calendar events, the topics
              they are doing in class, and study days and times;
            </li>
            <li>when they logged in and out, and on which of your family&apos;s devices.</li>
          </ul>
          <p>
            We never ask for or store a child&apos;s surname, photo, date of birth, ID number,
            address, school, phone number or email. Nicknames cannot contain numbers or email
            addresses. There is no chat, no messaging between children, no public profile and no
            leaderboard.
          </p>
        </LegalSection>

        <LegalSection title="4. Why we use it">
          <ul className="list-disc pl-6">
            <li>to run your account and keep it secure;</li>
            <li>
              to choose the next questions and explanations for your child, check their answers and
              keep track of what they can do on their own;
            </li>
            <li>
              to show you, the parent, how your child is doing and where they might need help;
            </li>
            <li>
              to send you the emails your account needs (confirmations, password resets, notices).
            </li>
          </ul>
          <p>
            The app works out your child&apos;s progress automatically from their answers. It never
            calls a child &quot;struggling&quot; from one session, says &quot;we don&apos;t know
            yet&quot; when there is too little to go on, and suggests involving you or a teacher
            when it cannot help enough. These conclusions are shown only to you; they are not school
            marks and are not used for any decision about your child outside Learners.
          </p>
          <p>
            We do not use anyone&apos;s information for advertising, we do not sell it, and we do
            not build marketing profiles.
          </p>
          <p>
            Legal basis: your consent as the child&apos;s parent or guardian (POPIA section 35), and
            what is needed to provide the service you signed up for.{" "}
            <ToComplete>lawyer to confirm the lawful bases</ToComplete>
          </p>
        </LegalSection>

        <LegalSection title="5. Who can see it">
          <ul className="list-disc pl-6">
            <li>
              You, and any other guardian linked to the same child. Every request is checked on our
              server so that a family can only ever see its own children.
            </li>
            <li>
              Your child, on a device you set up, after typing their PIN: only their own profile.
            </li>
            <li>
              Learners staff only when needed to run, secure or fix the service. Staff accounts need
              a second log-in step (an authenticator app).
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="6. Companies that help us run Learners">
          <p>
            We use no third-party analytics, trackers, advertising, outside fonts or outside
            scripts. Only these kinds of service providers (&quot;operators&quot;) handle
            information for us, and only to run the service:
          </p>
          <ul className="list-disc pl-6">
            <li>
              Hosting (our servers and database): <ToComplete>provider</ToComplete>. Before any real
              family uses Learners, the live app and database will be hosted in South Africa.
            </li>
            <li>
              Email delivery, to send account emails to your address:{" "}
              <ToComplete>provider, not chosen yet</ToComplete>.
            </li>
            <li>
              Phone notifications, only if you switch them on: your phone&apos;s own push service
              (run by Google, Apple or Mozilla, which may be outside South Africa) delivers an
              encrypted message. Notifications show no nickname and nothing your family typed: only
              the subject, the kind of reminder and the day.{" "}
              <ToComplete>lawyer to confirm the cross-border wording (POPIA section 72)</ToComplete>
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="7. Cookies and storage on your device">
          <p>
            We use only the cookies the app needs to work. None are for advertising or analytics.
          </p>
          <ul className="list-disc pl-6">
            <li>your log-in cookie (up to 7 days);</li>
            <li>
              a family-device cookie on a device you set up for your children (up to 180 days), so
              they can log in with their PIN;
            </li>
            <li>a child&apos;s log-in cookie (2 hours);</li>
            <li>the sound on/off choice, kept only on the device itself.</li>
          </ul>
        </LegalSection>

        <LegalSection title="8. How we protect it">
          <p>
            Passwords and PINs are stored only in scrambled form; connections are encrypted (https);
            repeated wrong passwords or PINs are slowed down or locked; password-reset links work
            once and for 1 hour, and a reset logs you out everywhere; important actions are recorded
            in the security record. No system is perfectly safe: if a breach affects your
            information, we will tell you and the Information Regulator as POPIA requires.
          </p>
        </LegalSection>

        <LegalSection title="9. How long we keep it">
          <p>
            We keep your account and your children&apos;s information while you use Learners, until
            you delete it (section 10). Some records are removed sooner: log-in sessions after 7
            days, children&apos;s log-ins after 2 hours, password-guessing counters within about a
            day, password-reset links after 1 hour, phone-link codes a day after they end, and the
            list of notifications sent after 30 days.
          </p>
          <p>
            When you delete a child or your account, their information is removed from our database
            straight away. What remains: the security record (random ID numbers only), and for a
            deleted child, your consent record for that child, unlinked and marked withdrawn, as
            proof of consent. Copies in our backups remain until those backups expire.{" "}
            <ToComplete>
              retention periods for backups, consent proof and the security record (lawyer)
            </ToComplete>
          </p>
        </LegalSection>

        <LegalSection title="10. Your rights and choices">
          <ul className="list-disc pl-6">
            <li>
              <strong>See and download</strong> everything we keep about your child, as a file, from
              your account page.
            </li>
            <li>
              <strong>Correct</strong> your child&apos;s details (nickname, grade, picture,
              languages) from your account page.
            </li>
            <li>
              <strong>Delete</strong> a child, or your whole account (with your password), from your
              account page. A child who also has another guardian stays for that guardian.
            </li>
            <li>
              <strong>Withdraw consent</strong> from your account page. You are then logged out,
              your family devices are removed, and Learners cannot be used until you agree again.
            </li>
            <li>
              Ask us for a copy of the information about you, to correct it, or object to how we use
              it: contact us (section 1).
            </li>
            <li>
              Complain to the Information Regulator (South Africa):{" "}
              <ToComplete>current contact details</ToComplete>.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="11. Children">
          <p>
            Only a parent or legal guardian aged 18 or older can create an account and add children.
            Children cannot sign up, buy anything or contact other people in Learners. Stars and
            other rewards are for fun only and have no money value.
          </p>
        </LegalSection>

        <LegalSection title="12. Changes to this notice">
          <p>
            When we change this notice we give it a new version number, and you are asked to read
            and agree to the new version before you continue using Learners.
          </p>
        </LegalSection>
      </div>
      <Link href="/" className="text-blue-700 underline">
        Back to home
      </Link>
    </Page>
  );
}
