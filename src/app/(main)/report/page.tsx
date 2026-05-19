import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Report a Listing | WaziRent — Help Us Keep the Marketplace Safe",
    description: "Report suspicious or inaccurate property listings to WaziRent so our team can investigate and remove unsafe offers.",
};

export default function ReportPage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-5xl py-24">
                <div className="max-w-3xl mb-14">
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Report a listing
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Help us keep WaziRent safe and reliable.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        If you suspect a listing is fraudulent, misleading, or violates our standards, share the details and our team will investigate immediately.
                    </p>
                </div>

                <div className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-10">
                    <div>
                        <h2 className="text-2xl font-semibold text-white mb-3">What to include</h2>
                        <ul className="list-disc list-inside space-y-3 text-[#B1ADA0] leading-relaxed">
                            <li>The listing title or ID if available.</li>
                            <li>Property location and the name of the agent or owner.</li>
                            <li>Why the listing appears suspicious or inaccurate.</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-2xl font-semibold text-white mb-3">What happens next</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            Our moderation team reviews every report within 24 hours. If a listing is found to be unsafe, it will be removed and the agent may be sanctioned.
                        </p>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-[#0B0B0B] p-8">
                        <p className="text-[#C9A84C] uppercase tracking-[0.3em] font-medium mb-4">Need immediate help?</p>
                        <h3 className="text-3xl font-serif text-white mb-3">Contact our support team directly</h3>
                        <p className="text-[#B1ADA0] leading-relaxed mb-6">
                            Email support@wazirent.com with urgent safety concerns or fraud reports. We take every report seriously and protect users with fast action.
                        </p>
                        <p className="text-sm text-[#8A8680]">If you are in immediate danger, contact local authorities before sending a report.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
