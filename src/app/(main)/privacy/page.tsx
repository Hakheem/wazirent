import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Privacy Policy | WaziRent",
    description: "Understand how WaziRent collects, uses, and protects your personal information when using our platform.",
};

export default function PrivacyPage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-5xl py-24 space-y-12">
                <div>
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Privacy policy
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Your privacy is protected on WaziRent.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        We collect only the information needed to deliver a trusted property search experience. That includes account details, inquiry records, and service preferences.
                    </p>
                </div>

                <section className="rounded-3xl border border-white/10 bg-white/5 p-10 space-y-8">
                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Data we collect</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            When you sign up or contact our agents, we may collect your name, email, phone number, location preferences, and communication history.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">How we use it</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            We use your data to personalize listings, respond to inquiries, manage subscriptions, and improve platform security. We do not sell your personal information to third parties.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Your control</h2>
                        <ul className="list-disc list-inside space-y-3 text-[#B1ADA0] leading-relaxed">
                            <li>Update your account details in your dashboard.</li>
                            <li>Opt out of marketing emails.</li>
                            <li>Request deletion or correction of your profile data.</li>
                        </ul>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-[#0B0B0B] p-8">
                        <p className="text-[#C9A84C] uppercase tracking-[0.3em] font-medium mb-4">Questions?</p>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            Reach out to our support team at <Link href="/contact" className="text-[#C9A84C] underline">/contact</Link> if you want to review how your information is stored and used.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
