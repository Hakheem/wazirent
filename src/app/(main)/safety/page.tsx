import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Safety Tips | WaziRent — Secure Property Search",
  description:
    "Learn how to stay safe when renting, buying, or selling property on WaziRent. Our practical tips protect you at every step.",
};

export default function SafetyPage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl py-24">
        <div className="mb-16 max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Safety tips
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Stay safe while searching for your next property.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            WaziRent helps you identify trusted listings, avoid common scams, and
            make confident decisions when leasing, buying, or engaging an agent.
          </p>
        </div>

        <div className="mb-16 grid gap-6 sm:gap-8 lg:grid-cols-3">
          {[
            {
              title: "Verify every listing",
              description:
                "Check property details, photos, and location before you visit. Avoid deals that request payment before a physical inspection.",
            },
            {
              title: "Meet agents in person",
              description:
                "Always meet the listing agent or property owner at the site. Confirm documentation and identity before sharing sensitive information.",
            },
            {
              title: "Protect your deposit",
              description:
                "Use official receipts and signed agreements when paying deposits. Don’t transfer funds to unknown accounts without verification.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-line bg-surface p-8 shadow-card transition-all duration-300 hover:border-gold-line hover:shadow-lift"
            >
              <h2 className="mb-4 font-serif text-2xl font-medium text-ink">
                {item.title}
              </h2>
              <p className="font-sans leading-relaxed text-ink-soft">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <section className="space-y-8">
          <div className="rounded-3xl border border-line bg-surface p-8 shadow-card sm:p-10">
            <h2 className="mb-6 font-serif text-3xl text-ink">
              What to ask before you sign
            </h2>
            <ul className="list-inside list-disc space-y-4 font-sans leading-relaxed text-ink-soft">
              <li>
                Has the property been inspected recently? Confirm the exact unit
                or plot being offered.
              </li>
              <li>
                Does the agent have valid agency registration and documented
                authority to represent the owner?
              </li>
              <li>
                Are utilities connected, and is the rate consistent with the
                advertised price?
              </li>
              <li>
                How is the rental deposit held and refunded? Ask for clear
                payment terms in writing.
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-gold-line bg-gold-soft/50 p-8 shadow-card sm:p-10">
            <h2 className="mb-4 font-serif text-3xl text-ink">
              Report concerns and suspicious listings
            </h2>
            <p className="mb-6 max-w-2xl font-sans leading-relaxed text-ink-soft">
              If something feels off, report the listing to our support team
              right away. WaziRent reviews every warning and helps protect other
              users from fraudulent offers.
            </p>
            <Link
              href="/report"
              className="inline-flex items-center justify-center rounded-full bg-gold px-7 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-gold-light"
            >
              Report a listing
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}


