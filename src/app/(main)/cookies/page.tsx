import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Cookies Policy | WaziRent",
    description: "Learn how WaziRent uses cookies and similar technologies to improve your browsing and property search experience.",
};

export default function CookiesPage() {
    return (
        <div className="wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-5xl py-24 space-y-12">
                <div>
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        Cookies policy
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        How WaziRent uses cookies to improve your experience.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        We use cookies and similar technologies to remember preferences, analyze traffic, and deliver a smoother property search experience.
                    </p>
                </div>

                <section className="rounded-3xl border border-white/10 bg-white/5 p-10 space-y-8">
                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">What cookies we use</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            We use essential cookies for site functionality, analytics cookies to understand usage patterns, and optional cookies to personalize recommendations.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Why cookies matter</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            Cookies help us remember your preferences, keep you signed in, and deliver listings faster. They also allow us to analyze page performance and improve the site.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl text-white font-semibold mb-3">Control your settings</h2>
                        <p className="text-[#B1ADA0] leading-relaxed">
                            Most browsers allow you to manage or disable cookies. If you disable cookies, some site features may not work as expected.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
