import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Report a Listing | WaziRent — Help Us Keep the Marketplace Safe",
  description:
    "Report suspicious or inaccurate property listings to WaziRent so our team can investigate and remove unsafe offers.",
};

export default function ReportPage() {
  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-5xl py-24">
        <div className="mb-14 max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            Report a listing
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Help us keep WaziRent safe and reliable.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            If you suspect a listing is fraudulent, misleading, or violates our
            standards, share the details and our team will investigate
            immediately.
          </p>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              What to include
            </h2>
            <ul className="list-inside list-disc space-y-3 font-sans leading-relaxed text-ink-soft">
              <li>The listing title or ID if available.</li>
              <li>Property location and the name of the agent or owner.</li>
              <li>Why the listing appears suspicious or inaccurate.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl font-medium text-ink">
              What happens next
            </h2>
            <p className="font-sans leading-relaxed text-ink-soft">
              Our moderation team reviews every report within 24 hours. If a
              listing is found to be unsafe, it will be removed and the agent
              may be sanctioned.
            </p>
          </div>

          <div className="rounded-3xl border border-gold-line bg-gold-soft/50 p-8 shadow-card">
            <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold-ink">
              Need immediate help?
            </p>
            <h3 className="mb-3 font-serif text-3xl text-ink">
              Contact our support team directly
            </h3>
            <p className="mb-6 font-sans leading-relaxed text-ink-soft">
              Email{" "}
              <a
                href="mailto:support@wazirent.com"
                className="font-medium text-brand-ink underline transition hover:text-brand"
              >
                support@wazirent.com
              </a>{" "}
              with urgent safety concerns or fraud reports. We take every report
              seriously and protect users with fast action.
            </p>
            <p className="font-sans text-sm text-ink-muted">
              If you are in immediate danger, contact local authorities before
              sending a report.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


