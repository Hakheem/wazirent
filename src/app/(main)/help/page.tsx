import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Help Center | WaziRent — Support & FAQs",
  description:
    "Find answers to common questions about renting, buying, and using the WaziRent platform.",
};

export default function HelpPage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl space-y-12 py-24">
        <div className="max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Help center
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Get answers quickly for buyers, renters and agents.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            Browse the most common questions, learn how our service works, and
            get support for your next property transaction.
          </p>
        </div>

        <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
          {[
            {
              title: "Search and save listings",
              description:
                "Learn how to find homes, use filters, and save listings for later review.",
            },
            {
              title: "Contact agents",
              description:
                "Find out how to contact agents securely and compare offers from trusted professionals.",
            },
            {
              title: "Manage your account",
              description:
                "Update your profile, review your saved searches, and manage communication preferences.",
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

        <div className="rounded-3xl border border-gold-line bg-gold-soft/50 p-8 shadow-card sm:p-10">
          <h2 className="mb-4 font-serif text-3xl text-ink">Need more help?</h2>
          <p className="mb-6 max-w-2xl font-sans leading-relaxed text-ink-soft">
            If you still have questions, our support team is ready to assist. We
            also have specialized guides for agents and safety resources for
            every listing.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/help/agents"
              className="rounded-full border border-gold-ink px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-gold-ink transition hover:bg-gold-soft"
            >
              Agent guide
            </Link>
            <Link
              href="/contact"
              className="rounded-full bg-gold px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-gold-light"
            >
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


