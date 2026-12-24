import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | WaziRent",
  description:
    "Read the WaziRent terms of service for using our property marketplace and agent platform.",
};

export default function TermsPage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-5xl space-y-12 py-24">
        <div>
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Terms of service
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Terms for using WaziRent safely and fairly.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            These terms explain how you may use WaziRent, how we handle
            accounts, and what to expect when buying, selling, or renting
            through our platform.
          </p>
        </div>

        <section className="space-y-8">
          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Account use
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              You are responsible for keeping your account credentials secure.
              WaziRent is not liable for unauthorized access from shared or
              compromised devices.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Content and listings
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              Listings are provided by agents and owners. WaziRent strives to
              verify information, but every user should confirm the details
              before completing a transaction.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Subscription and payments
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              Paid plans and free trials are subject to the subscription terms
              you agree to at checkout. If a trial expires, you must select a
              paid plan to continue using agent features.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Liability
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              WaziRent provides a marketplace and support tools; we do not
              guarantee property transactions or assume responsibility for
              third-party agreements.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

