import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Safety Tips | WaziRent — Secure Property Search",
    description: "Learn how to stay safe when renting, buying, or selling property on WaziRent. Our practical tips protect you at every step.",
};

export default function SafetyPage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-6xl py-24">
                <div className="max-w-3xl mb-16">
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Safety tips
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Stay safe while searching for your next property.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        WaziRent helps you identify trusted listings, avoid common scams, and make confident decisions when leasing, buying, or engaging an agent.
                    </p>
                </div>

                <div className="grid gap-10 lg:grid-cols-3 mb-20">
                    {[
                        {
                            title: "Verify every listing",
                            description: "Check property details, photos, and location before you visit. Avoid deals that request payment before a physical inspection."
                        },
                        {
                            title: "Meet agents in person",
                            description: "Always meet the listing agent or property owner at the site. Confirm documentation and identity before sharing sensitive information."
                        },
                        {
                            title: "Protect your deposit",
                            description: "Use official receipts and signed agreements when paying deposits. Don’t transfer funds to unknown accounts without verification."
                        },
                    ].map((item) => (
                        <div key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-8">
                            <h2 className="text-2xl font-semibold text-white mb-4">{item.title}</h2>
                            <p className="text-[#B1ADA0] leading-relaxed">{item.description}</p>
                        </div>
                    ))}
                </div>

                <section className="space-y-10">
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-10">
                        <h2 className="font-serif text-3xl text-white mb-6">What to ask before you sign</h2>
                        <ul className="space-y-4 text-[#B1ADA0] leading-relaxed list-disc list-inside">
                            <li>Has the property been inspected recently? Confirm the exact unit or plot being offered.</li>
                            <li>Does the agent have valid agency registration and documented authority to represent the owner?</li>
                            <li>Are utilities connected, and is the rate consistent with the advertised price?</li>
                            <li>How is the rental deposit held and refunded? Ask for clear payment terms in writing.</li>
                        </ul>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/5 p-10">
                        <h2 className="font-serif text-3xl text-white mb-6">Report concerns and suspicious listings</h2>
                        <p className="text-[#B1ADA0] leading-relaxed mb-6">
                            If something feels off, report the listing to our support team right away. WaziRent reviews every warning and helps protect other users from fraudulent offers.
                        </p>
                        <Link
                            href="/report"
                            className="inline-flex items-center justify-center rounded-full border border-[#C9A84C] bg-transparent px-7 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0B0B0B] transition"
                        >
                            Report a listing
                        </Link>
                    </div>
                </section>
            </div>
        </div>
    );
}
