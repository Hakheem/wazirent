import Container from "@/components/layout/Container";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "How It Works | WaziRent — Buyers, Renters and Agents",
    description: "Learn how WaziRent helps renters, buyers, and agents work smarter with our guided property search and agent onboarding experience.",
};

export default function HowItWorksPage() {
    return (
        <Container className="mx-auto min-h-screen">
            <div className=" mx-auto max-w-6xl py-24 md:py-28">
                <div className="max-w-3xl my-16">
            
                    <h1 className="font-serif text-5xl md:text-6xl tracking-tight mb-6">
                        Finding and listing property made simple for every user.
                    </h1>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                        Whether you’re searching for your next home or building an agent business, WaziRent connects you to the right listings, tenants, guidance, and tools for every step of the way.
                    </p>
                </div>

                <section className="grid gap-12 lg:grid-cols-[1fr_0.85fr] mt-8 mb-20">
                    <div className="space-y-6">
                        <h2 className="font-medium font-serif capitalize text-4xl">For home seekers and tenants</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Start with a tailored search, book viewings instantly, and receive advice from knowledgeable agents. WaziRent makes property discovery fast, secure, and transparent.
                        </p>
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold text-xl  mb-2">1. Find the right home</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Filter listings by location, budget, type, and amenities. See verified photos, neighborhood details, and rental expectations before you enquire.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-xl  mb-2">2. Connect with an expert</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Use our built-in contact tools to message an agent directly. Ask about availability, paperwork, and move-in costs without leaving the platform.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-xl  mb-2">3. Confirm with confidence</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    Receive support on tenancy agreements, deposit requirements, and transition planning. We help you understand the full cost and next steps.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="rounded-xl border border-white/10 bg-[#EEEBE3] p-8">
                            <h3 className="font-serif text-3xl  mb-4">One platform for every move</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Save your favorite listings, schedule viewings, and track conversations from one dashboard. WaziRent keeps the renter experience organized, even during busy search periods.
                            </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-[#EEEBE3] p-8">
                            <h3 className="font-serif text-3xl  mb-4">Built-in support and secure guidance</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Access how-to articles, safety advice, and contact details for trusted agents. We recommend the best path for both local renters and international relocation clients.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="space-y-8">
                    <div className="mb-8">
                        
                        <h2 className="font-serif text-5xl  leading-tight">How agents grow their business on WaziRent</h2>
                    </div>

                    <div className="grid gap-8 xl:grid-cols-3">
                        <div className="rounded-xl border border-white/10 bg-[#EEEBE3] shadow-card p-8">
                            <h3 className="font-medium text-2xl  mb-3">Create your professional profile</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Register as an agent, complete your profile, and highlight your experience. Your profile becomes a trusted hub for leads, listings, and verification details.
                            </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#EEEBE3] shadow-card p-8">
                            <h3 className="font-medium text-2xl  mb-3">Launch your trial</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                New agents receive a 21-day free trial to list properties, manage leads, and understand the dashboard. After the trial expires, switch to a paid plan to continue growing.
                            </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#EEEBE3] shadow-card p-8">
                            <h3 className="font-medium text-2xl  mb-3">Convert traffic into clients</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Share listings with high-quality images, publish featured placements, and follow up with leads through the built-in interface. WaziRent makes lead management simpler.
                            </p>
                        </div>
                    </div>
                </section>


            </div>
        </Container>
    );
}
