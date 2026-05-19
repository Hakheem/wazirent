import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms of Service | WaziRent",
    description: "Read the WaziRent terms of service for using our property marketplace and agent platform.",
};

export default function TermsPage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-5xl py-24 space-y-12">
                <div>
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Terms of service
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Terms for using WaziRent safely and fairly.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        These terms explain how you may use WaziRent, how we handle accounts, and what to expect when buying, selling, or renting through our platform.
                    </p>
                </div>

                <section className="rounded-3xl border border-white/10 bg-white/5 p-10 space-y-8">
                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Account use</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            You are responsible for keeping your account credentials secure. WaziRent is not liable for unauthorized access from shared or compromised devices.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Content and listings</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            Listings are provided by agents and owners. WaziRent strives to verify information, but every user should confirm the details before completing a transaction.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Subscription and payments</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            Paid plans and free trials are subject to the subscription terms you agree to at checkout. If a trial expires, you must select a paid plan to continue using agent features.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Liability</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            WaziRent provides a marketplace and support tools; we do not guarantee property transactions or assume responsibility for third-party agreements.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
