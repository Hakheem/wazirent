import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | WaziRent",
  description:
    "Understand how WaziRent collects, uses, and protects your personal information when using our platform.",
};

export default function PrivacyPage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-5xl space-y-12 py-24">
        <div>
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Privacy policy
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Your privacy is protected on WaziRent.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            We collect only the information needed to deliver a trusted
            property search experience. That includes account details, inquiry
            records, and service preferences.
          </p>
        </div>

        <section className="space-y-8">
          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Data we collect
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              When you sign up or contact our agents, we may collect your name,
              email, phone number, location preferences, and communication
              history.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              How we use it
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              We use your data to personalize listings, respond to inquiries,
              manage subscriptions, and improve platform security. We do not
              sell your personal information to third parties.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Your control
            </h2>
            <ul className="list-inside list-disc space-y-3 font-sans leading-relaxed text-ink-soft">
              <li>Update your account details in your dashboard.</li>
              <li>Opt out of marketing emails.</li>
              <li>Request deletion or correction of your profile data.</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-gold-line bg-gold-soft/50 p-8 shadow-card">
            <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-ink">
              Questions?
            </p>
            <p className="font-sans leading-relaxed text-ink-soft">
              Reach out to our support team at{" "}
              <Link
                href="/contact"
                className="font-medium text-brand-ink underline transition hover:text-brand"
              >
                /contact
              </Link>{" "}
              if you want to review how your information is stored and used.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}


