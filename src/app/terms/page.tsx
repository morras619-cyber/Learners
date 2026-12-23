import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner, LegalSection, Page, ToComplete } from "@/components/ui";
import { TERMS_VERSION } from "@/legal/versions";

export const metadata: Metadata = { title: "Terms (draft) - Wraggies" };

/**
 * DRAFT Terms of use. Keep the draft banner until a lawyer approves the text. Whenever this text
 * changes, change TERMS_VERSION (src/legal/versions.ts): parents are then asked to agree again.
 * Payment and subscription terms are placeholders until the founder chooses prices and a
 * payment provider.
 */
export default function TermsPage() {
  return (
    <Page title="Terms">
      <DraftLegalBanner />
      <p className="text-sm text-zinc-600">Version: {TERMS_VERSION}</p>
      <div className="flex flex-col gap-6 text-base leading-relaxed">
        <p>
          These terms are the agreement between you (the parent or guardian) and{" "}
          <ToComplete>legal name of the business</ToComplete> (&quot;Wraggies&quot;, &quot;we&quot;)
          for using Wraggies. Please also read our{" "}
          <Link href="/privacy" className="text-blue-700 underline">
            Privacy Notice
          </Link>
          .
        </p>

        <LegalSection title="1. What Wraggies is">
          <p>
            Wraggies gives children in Grades 1 to 7 practice, explanations and check-ups that
            follow the South African curriculum (CAPS and the Department of Basic Education&apos;s
            annual teaching plans). It works alongside teachers and school; it does not replace
            them. Wraggies is not a product of the Department of Basic Education.
          </p>
          <p>
            Practice content is checked against CAPS and approved by Wraggies; anything still in
            draft is marked as a prototype. Review by practising teachers is ongoing: the content is
            not yet teacher-reviewed.
          </p>
        </LegalSection>

        <LegalSection title="2. Who can use it">
          <ul className="list-disc pl-6">
            <li>Accounts are for parents and legal guardians aged 18 or older.</li>
            <li>
              You may add only children you are the parent or legal guardian of, and you agree to
              their information being used as the Privacy Notice describes.
            </li>
            <li>Children use Wraggies through your account, on devices you set up.</li>
          </ul>
        </LegalSection>

        <LegalSection title="3. Your account">
          <ul className="list-disc pl-6">
            <li>
              Keep your password private. If you forget it, use &quot;Forgot password?&quot; on the
              log-in page.
            </li>
            <li>
              Help your children keep their PINs private, and remove a device from your account if
              it is lost or no longer used by your family.
            </li>
            <li>
              You are responsible for how your account and your children&apos;s profiles are used.
            </li>
            <li>Tell us straight away if you think someone else has used your account.</li>
          </ul>
        </LegalSection>

        <LegalSection title="4. Learning content">
          <ul className="list-disc pl-6">
            <li>
              We check our questions and explanations carefully against the curriculum, but mistakes
              can happen. Please tell us if you find one.
            </li>
            <li>
              Some content may be shown with a note that it has not yet been reviewed by a teacher.
            </li>
            <li>
              The progress Wraggies shows is a guide based on your child&apos;s answers in the app.
              It is not a school mark, a formal assessment or a diagnosis.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="5. Fair use">
          <p>You agree not to:</p>
          <ul className="list-disc pl-6">
            <li>try to see or change another family&apos;s information;</li>
            <li>
              try to get around our security, overload the service, or copy it with automated tools;
            </li>
            <li>share your account with people outside your family;</li>
            <li>use Wraggies against the law.</li>
          </ul>
        </LegalSection>

        <LegalSection title="6. Rewards">
          <p>
            Stars, outfits and stickers are for fun and motivation only. They cannot be bought, sold
            or exchanged, and have no money value.
          </p>
        </LegalSection>

        <LegalSection title="7. Subscription and payment">
          <p>
            <ToComplete>
              prices, free trial (if any), what is included, how and when payment is taken, renewal,
              cancellation, refunds and the cooling-off period under the Consumer Protection Act and
              the Electronic Communications and Transactions Act. To be written once the founder has
              chosen prices and a payment provider.
            </ToComplete>
          </p>
        </LegalSection>

        <LegalSection title="8. Availability and changes">
          <p>
            We work to keep Wraggies available, but it may sometimes be unavailable for maintenance
            or reasons outside our control. We may improve or change features over time.
          </p>
        </LegalSection>

        <LegalSection title="9. Ending your use">
          <p>
            You can delete your account at any time from your account page; this deletes your
            children&apos;s information as the Privacy Notice explains. We may suspend an account
            that breaks these terms.{" "}
            <ToComplete>
              what happens to a paid subscription on cancellation or suspension
            </ToComplete>
          </p>
        </LegalSection>

        <LegalSection title="10. Responsibility">
          <p>
            <ToComplete>
              limits of liability and consumer rights, to be written by a lawyer in line with the
              Consumer Protection Act
            </ToComplete>
          </p>
        </LegalSection>

        <LegalSection title="11. Ownership">
          <p>
            The Wraggies app, its questions, explanations, pictures and characters belong to us or
            are used with permission. Curriculum documents belong to the Department of Basic
            Education. You may use Wraggies for your own family&apos;s learning.
          </p>
        </LegalSection>

        <LegalSection title="12. Law, changes and contact">
          <p>
            These terms are governed by the law of South Africa. When we change them we give them a
            new version number, and you are asked to agree to the new version before you continue.
            Contact: <ToComplete>support email address</ToComplete>.
          </p>
        </LegalSection>
      </div>
      <Link href="/" className="text-blue-700 underline">
        Back to home
      </Link>
    </Page>
  );
}
