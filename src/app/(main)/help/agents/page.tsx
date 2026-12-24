import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Agent Guide | WaziRent — Start Selling Properties",
  description:
    "A step-by-step guide for agents to onboard, manage listings, and use WaziRent to grow property sales.",
};

export default function AgentGuidePage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl space-y-12 py-24">
        <div className="max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Agent guide
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Everything agents need to list and close more properties.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            From onboarding and trial activation to lead management and
            subscription payments, WaziRent supports every step of your property
            business.
          </p>
        </div>

        <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
          {[
            {
              title: "Complete agent onboarding",
              description:
                "Add your credentials, upload a profile, and begin your 21-day free trial instantly.",
            },
            {
              title: "List high-quality properties",
              description:
                "Create compelling listing pages with images, amenities, location details, and featured placement options.",
            },
            {
              title: "Track leads and performance",
              description:
                "See which listings attract the most interest, answer inquiries quickly, and convert viewings into contracts.",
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
          <h2 className="mb-4 font-serif text-3xl text-ink">
            Know your trial and payment flow
          </h2>
          <ol className="list-inside list-decimal space-y-4 font-sans leading-relaxed text-ink-soft">
            <li>
              Begin with your agent profile and onboarding details. A 21-day
              trial starts immediately once onboarding completes.
            </li>
            <li>
              During the trial, your dashboard remains active for listing and
              lead management. Check the subscription page for the trial end
              date.
            </li>
            <li>
              After the trial ends, choose a paid plan on the subscription page
              to keep your account active and continue receiving leads.
            </li>
          </ol>
          <p className="mt-6 font-sans leading-relaxed text-ink-soft">
            If you need help between onboarding and subscription, open a ticket
            through{" "}
            <Link
              href="/contact"
              className="font-medium text-brand-ink underline transition hover:text-brand"
            >
              contact support
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

