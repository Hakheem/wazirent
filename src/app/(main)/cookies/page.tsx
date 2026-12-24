import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookies Policy | WaziRent",
  description:
    "Learn how WaziRent uses cookies and similar technologies to improve your browsing and property search experience.",
};

export default function CookiesPage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-5xl space-y-12 py-24">
        <div>
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Cookies policy
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            How WaziRent uses cookies to improve your experience.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            We use cookies and similar technologies to remember preferences,
            analyze traffic, and deliver a smoother property search experience.
          </p>
        </div>

        <section className="space-y-8 k">
          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              What cookies we use
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              We use essential cookies for site functionality, analytics cookies
              to understand usage patterns, and optional cookies to personalize
              recommendations.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Why cookies matter
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              Cookies help us remember your preferences, keep you signed in, and
              deliver listings faster. They also allow us to analyze page
              performance and improve the site.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              Control your settings
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              Most browsers allow you to manage or disable cookies. If you
              disable cookies, some site features may not work as expected.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

