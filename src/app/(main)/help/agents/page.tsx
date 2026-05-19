import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Agent Guide | WaziRent — Start Selling Properties",
    description: "A step-by-step guide for agents to onboard, manage listings, and use WaziRent to grow property sales.",
};

export default function AgentGuidePage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-6xl py-24 space-y-12">
                <div className="max-w-3xl">
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Agent guide
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Everything agents need to list and close more properties.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        From onboarding and trial activation to lead management and subscription payments, WaziRent supports every step of your property business.
                    </p>
                </div>

                <div className="grid gap-10 lg:grid-cols-3">
                    {[
                        {
                            title: "Complete agent onboarding",
                            description: "Add your credentials, upload a profile, and begin your 21-day free trial instantly.",
                        },
                        {
                            title: "List high-quality properties",
                            description: "Create compelling listing pages with images, amenities, location details, and featured placement options.",
                        },
                        {
                            title: "Track leads and performance",
                            description: "See which listings attract the most interest, answer inquiries quickly, and convert viewings into contracts.",
                        },
                    ].map((item) => (
                        <div key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-8">
                            <h2 className="text-2xl font-semibold text-white mb-4">{item.title}</h2>
                            <p className="text-[#B1ADA0] leading-relaxed">{item.description}</p>
                        </div>
                    ))}
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#0B0B0B] p-10">
                    <h2 className="text-3xl font-serif text-white mb-4">Know your trial and payment flow</h2>
                    <ol className="list-decimal list-inside space-y-4 text-[#B1ADA0] leading-relaxed">
                        <li>
                            Begin with your agent profile and onboarding details. A 21-day trial starts immediately once onboarding completes.
                        </li>
                        <li>
                            During the trial, your dashboard remains active for listing and lead management. Check the subscription page for the trial end date.
                        </li>
                        <li>
                            After the trial ends, choose a paid plan on the subscription page to keep your account active and continue receiving leads.
                        </li>
                    </ol>
                    <p className="text-[#B1ADA0] leading-relaxed mt-6">
                        If you need help between onboarding and subscription, open a ticket through <Link href="/contact" className="text-[#C9A84C] underline">contact support</Link>.
                    </p>
                </div>
            </div>
        </div>
    );
}
