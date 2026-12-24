import { Check, Zap, Building2, Star, Shield, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Metadata } from "next";
import FAQ from "@/components/general/FAQ";

export const metadata: Metadata = {
  title: "Pricing | WaziRent — Simple, Transparent Plans",
  description:
    "Choose the perfect plan for your property needs. From individual landlords to professional agents, we have you covered.",
};

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for individual landlords and small property owners.",
    price: 3600,
    badge: null,
    features: [
      "Up to 15 active listings",
      "Basic property analytics",
      "Tenant enquiry management",
      "Standard listing visibility",
      "Email support (24h response)",
      "Photo uploads",
      "Basic insights dashboard",
    ],
    cta: "Get Started",
    isPro: false,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For agents and landlords who want maximum exposure and tools.",
    price: 4860,
    badge: "Most Popular",
    features: [
      "Up to 40 active listings",
      "Advanced analytics & insights",
      "Priority listing placement",
      "Priority 24/7 chat support",
      "HD Photo uploads",
      "Featured listing add-on access",
      "Verified landlord badge",
      "CSV export of enquiries",
    ],
    cta: "Go Pro",
    isPro: true,
  },
];

const FEATURED_INFO = {
  price: 150,
  duration: 7,
  perks: [
    "Highlighted in search results",
    "Featured on homepage",
    "Bold listing card with 'Featured' badge",
    "Push notifications to interested tenants",
    "3× more views on average",
  ],
};

export default async function PricingPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string } | undefined)?.role;

  // Determine CTA destination per plan
  function getPlanHref(planId: string) {
    if (!session) return `/sign-up?plan=${planId}`;
    if (role === "USER") return null;
    return `/dashboard/subscription?plan=${planId}`;
  }

  const isBlockedUser = !!session && role === "USER";

  return (
    <main className="min-h-screen bg-paper font-sans text-ink">
      {/* Hero Section */}
      <section className="relative overflow-hidden pb-16 pt-32 text-center">
        <div className="relative z-10 mx-auto max-w-3xl px-4">
          <h1 className="mb-6 font-serif text-4xl tracking-tight text-ink md:text-5xl lg:text-6xl">
            List smarter.{" "}
            <span className="italic text-gold-ink">Rent faster.</span>
          </h1>

          <p className="mx-auto max-w-xl text-lg leading-relaxed text-ink-muted">
            Choose the plan that fits your needs. No hidden fees, cancel anytime.
          </p>

          {/* Warn standard users they need an agent account */}
          {isBlockedUser && (
            <div className="mt-8 inline-flex items-center gap-3 rounded-lg border border-gold-line bg-gold-soft px-5 py-3 text-sm text-gold-ink">
              <Shield className="h-4 w-4 shrink-0" />
              <span>
                These plans are for agents and landlords. Upgrade your account
                type to subscribe.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Plan Cards */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          {PLANS.map((plan) => {
            const href = getPlanHref(plan.id);
            return (
              <Card
                key={plan.id}
                className={cn(
                  "relative flex flex-col border bg-surface text-ink transition-all duration-300",
                  plan.isPro
                    ? "scale-[1.02] border-gold shadow-lift"
                    : "border-line shadow-card hover:border-line-strong",
                )}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
                    <Badge className="border border-brand-hover bg-brand px-4 py-1 text-xs font-semibold text-white shadow-card">
                      {plan.badge}
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-4">

                  <CardTitle className="font-medium text-2xl text-ink">
                    {plan.name}
                  </CardTitle>

                  <CardDescription className="text-sm text-ink-muted">
                    {plan.description}
                  </CardDescription>

                  <div className="pt-4">
                    <span className="font-semibold text-4xl text-ink">
                      KES {plan.price.toLocaleString()}
                    </span>
                    <span className="ml-2 text-sm text-ink-muted">/month</span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            plan.isPro ? "text-gold-ink" : "text-ink-faint",
                          )}
                        />
                        <span
                          className={
                            plan.isPro ? "text-ink" : "text-ink-soft"
                          }
                        >
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-6">
                  {isBlockedUser ? (
                    <Button
                      variant="outline"
                      className="w-full cursor-not-allowed border-line bg-sunken text-ink-muted"
                      size="lg"
                      disabled
                    >
                      Agent accounts only
                    </Button>
                  ) : href ? (
                    <Button
                      asChild
                      variant={plan.isPro ? "default" : "outline"}
                      className={cn(
                        "w-full transition-all duration-300",
                        plan.isPro
                          ? "bg-brand text-white hover:bg-brand-hover"
                          : "border-line bg-surface text-ink hover:text-foreground hover:border-line-strong ",
                      )}
                      size="lg"
                    >
                      <Link href={href}>{plan.cta}</Link>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      variant={plan.isPro ? "default" : "outline"}
                      className={cn(
                        "w-full",
                        plan.isPro
                          ? "bg-brand text-white hover:bg-brand-hover"
                          : "border-line bg-surface text-ink hover:bg-sunken",
                      )}
                      size="lg"
                    >
                      <Link href={`/sign-up?plan=${plan.id}`}>{plan.cta}</Link>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-ink-muted">
          <Clock className="h-4 w-4" />
          <span>
            All plans include a 21-day free trial. No credit card required to
            start.
          </span>
        </div>
      </section>

      {/* Featured Listings Add-on */}
      <section className="border-t border-white/5 bg-[#0A0A0A] py-20">
        <div className="mx-auto max-w-4xl px-4">
          <div className="mb-8 text-center">
            
            <h2 className="mb-3 font-serif text-3xl text-[#F0EDE6] md:text-4xl">
              Stand out from the crowd
            </h2>
            <p className="mx-auto max-w-2xl text-[#8A8680]">
              Boost any individual listing to the top of search results for{" "}
              {FEATURED_INFO.duration} days. Available to all subscribers, no
              plan upgrade needed.
            </p>
          </div>

          <Card className="border border-yellow-500/20 bg-[#141414]">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col items-center gap-8 md:flex-row">
                <div className="text-center md:flex-1 md:text-left">
                  <div className="mb-2 flex items-baseline justify-center gap-1 md:justify-start">
                    <span className="font-serif text-5xl text-[#F0EDE6]">
                      KES {FEATURED_INFO.price}
                    </span>
                    <span className="text-[#8A8680]">
                      / {FEATURED_INFO.duration} days
                    </span>
                  </div>
                  <p className="text-sm text-[#8A8680]">
                    One-time payment per listing. Automatically expires after{" "}
                    {FEATURED_INFO.duration} days.
                  </p>
                </div>

                <div className="md:flex-1">
                  <ul className="space-y-2.5">
                    {FEATURED_INFO.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5 text-sm">
                        <Star className="h-4 w-4 shrink-0 fill-yellow-500 text-yellow-500" />
                        <span className="text-[#E0DDD6]">{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-3xl px-4 py-20">
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl text-ink md:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>

        <FAQ />
      </section>

      {/* CTA Section */}
      <section className="px-4 pb-24 pt-6">
        <div className="mx-auto max-w-5xl rounded-3xl border border-gold-line/60 bg-ink px-6 py-14 text-center text-surface shadow-pop sm:px-12 md:py-16">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
            Start Publishing
          </span>
          <h2 className="mb-4 font-serif text-3xl text-white md:text-4xl lg:text-5xl">
            Ready to start listing?
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-surface/80 sm:text-lg">
            Join agents and landlords already using WaziRent with a
            21-day free trial.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-12 bg-gold px-8 font-semibold text-ink hover:bg-gold-light"
            >
              <Link href={session ? "/dashboard/subscription" : "/sign-up"}>
                {session ? "View Dashboard" : "Get Started"}
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 border-surface/25 bg-transparent px-7 text-white hover:border-gold/60 hover:bg-white/10 hover:text-gold-light"
            >
              <Link href="/contact">Contact Sales</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}


