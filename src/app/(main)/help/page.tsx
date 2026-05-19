import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Help Center | WaziRent — Support & FAQs",
    description: "Find answers to common questions about renting, buying, and using the WaziRent platform.",
};

export default function HelpPage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-6xl py-24 space-y-12">
                <div className="max-w-3xl">
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Help center
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Get answers quickly for buyers, renters and agents.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        Browse the most common questions, learn how our service works, and get support for your next property transaction.
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    {[
                        {
                            title: "Search and save listings",
                            description: "Learn how to find homes, use filters, and save listings for later review.",
                        },
                        {
                            title: "Contact agents",
                            description: "Find out how to contact agents securely and compare offers from trusted professionals.",
                        },
                        {
                            title: "Manage your account",
                            description: "Update your profile, review your saved searches, and manage communication preferences.",
                        },
                    ].map((item) => (
                        <div key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-8">
                            <h2 className="text-2xl font-semibold text-white mb-4">{item.title}</h2>
                            <p className="text-[#B1ADA0] leading-relaxed">{item.description}</p>
                        </div>
                    ))}
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#0B0B0B] p-10">
                    <h2 className="text-3xl font-serif text-white mb-4">Need more help?</h2>
                    <p className="text-[#B1ADA0] leading-relaxed mb-6">
                        If you still have questions, our support team is ready to assist. We also have specialized guides for agents and safety resources for every listing.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <Link href="/help/agents" className="rounded-full border border-[#C9A84C] px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#C9A84C] hover:bg-[#C9A84C]/10 transition">
                            Agent guide
                        </Link>
                        <Link href="/contact" className="rounded-full bg-[#C9A84C] px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#0B0B0B] hover:bg-[#E2C47A] transition">
                            Contact support
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
