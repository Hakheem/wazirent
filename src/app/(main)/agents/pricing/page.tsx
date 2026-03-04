import { Check, Zap, Building2, Star, Shield, Clock } from "lucide-react";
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
  description: "Choose the perfect plan for your property needs. From individual landlords to professional agents, we have you covered.",
};

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for individual landlords and small property owners.",
    price: 3600,
    badge: null,
    icon: Building2,
    features: [
      "Up to 40 active listings",
      "Basic property analytics",
      "Tenant enquiry management",
      "Standard listing visibility",
      "Email support (24h response)",
      "Photo uploads (up to 10/listing)",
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
    icon: Zap,
    features: [
      "Up to 100 active listings",
      "Advanced analytics & insights",
      "Priority enquiry management",
      "Priority listing placement",
      "Priority 24/7 chat support",
      "Photo uploads (up to 30/listing)",
      "Featured listing add-on access",
      "Verified landlord badge",
      "CSV export of enquiries",
      "API access for integrations",
    ],
    cta: "Go Pro",
    isPro: true,
  },
];

const FEATURED_INFO = {
  price: 125,
  duration: 7,
  perks: [
    "Highlighted in search results with gold border",
    "Featured on homepage carousel",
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
    <main className="min-h-screen bg-[#0F0F0F] text-[#F0EDE6] font-sans">
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 padded text-center relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#C9A84C]/5 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-3xl mx-auto">
          <Badge 
            variant="outline" 
            className="mb-6 border-[#C9A84C]/20 text-[#C9A84C] bg-[#C9A84C]/5 px-4 py-1.5 text-xs uppercase tracking-wider"
          >
            Simple, transparent pricing
          </Badge>
          
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mb-6">
            List smarter.{" "}
            <span className="text-[#C9A84C] italic">Rent faster.</span>
          </h1>
          
          <p className="text-lg text-[#8A8680] max-w-xl mx-auto leading-relaxed">
            Choose the plan that fits your needs. No hidden fees, cancel anytime.
          </p>

          {/* Warn standard users they need an agent account */}
          {isBlockedUser && (
            <div className="mt-8 inline-flex items-center gap-3 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-5 py-3 rounded-lg text-sm">
              <Shield className="w-4 h-4 shrink-0" />
              <span>These plans are for agents and landlords. Upgrade your account type to subscribe.</span>
            </div>
          )}
        </div>
      </section>

      {/* Plan Cards */}
      <section className="py-16 padded max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const href = getPlanHref(plan.id);
            return (
              <Card
                key={plan.id}
                className={cn(
                  "relative flex flex-col border transition-all duration-300 bg-[#141414]",
                  plan.isPro 
                    ? "border-[#C9A84C] shadow-2xl shadow-[#C9A84C]/10 scale-[1.02]" 
                    : "border-white/5 hover:border-[#C9A84C]/30"
                )}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-[#C9A84C] text-[#0F0F0F] border-0 px-4 py-1 text-xs font-semibold shadow-lg">
                      {plan.badge}
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="pb-4">
                  <div className={cn(
                    "w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-all duration-300",
                    plan.isPro 
                      ? "bg-[#C9A84C] text-[#0F0F0F]" 
                      : "bg-white/5 text-[#8A8680]"
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <CardTitle className="font-serif text-2xl text-[#F0EDE6]">
                    {plan.name}
                  </CardTitle>
                  
                  <CardDescription className="text-[#8A8680] text-sm">
                    {plan.description}
                  </CardDescription>
                  
                  <div className="pt-4">
                    <span className="font-serif text-4xl text-[#F0EDE6]">
                      KES {plan.price.toLocaleString()}
                    </span>
                    <span className="text-[#8A8680] text-sm ml-2">/month</span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm">
                        <Check className={cn(
                          "w-4 h-4 mt-0.5 shrink-0",
                          plan.isPro ? "text-[#C9A84C]" : "text-[#5A5750]"
                        )} />
                        <span className={plan.isPro ? "text-[#F0EDE6]" : "text-[#8A8680]"}>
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
                      className="w-full border-white/10 text-[#8A8680] cursor-not-allowed"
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
                          ? "bg-[#C9A84C] hover:bg-[#E2C47A] text-[#0F0F0F]" 
                          : "border-white/10 text-[#F0EDE6] hover:bg-white/5 hover:border-[#C9A84C]/30"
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
                          ? "bg-[#C9A84C] hover:bg-[#E2C47A] text-[#0F0F0F]" 
                          : "border-white/10 text-[#F0EDE6] hover:bg-white/5"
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

        <div className="flex items-center justify-center gap-2 mt-8 text-sm text-[#8A8680]">
          <Clock className="w-4 h-4" />
          <span>All plans include a 21-day free trial. No credit card required to start.</span>
        </div>
      </section>

      {/* Featured Listings Add-on */}
      <section className="py-20 padded bg-[#0A0A0A] border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-4 py-1.5 rounded-full text-xs font-medium mb-4">
              <Star className="w-3.5 h-3.5 fill-yellow-500" />
              Featured Listings Add-on
            </div>
            <h2 className="font-serif text-3xl md:text-4xl text-[#F0EDE6] mb-3">
              Stand out from the crowd
            </h2>
            <p className="text-[#8A8680] max-w-2xl mx-auto">
              Boost any individual listing to the top of search results for {FEATURED_INFO.duration} days.
              Available to all subscribers — no plan upgrade needed.
            </p>
          </div>

          <Card className="border border-yellow-500/20 bg-[#141414]">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="text-center md:text-left md:flex-1">
                  <div className="flex items-baseline gap-1 justify-center md:justify-start mb-2">
                    <span className="font-serif text-5xl text-[#F0EDE6]">KES {FEATURED_INFO.price}</span>
                    <span className="text-[#8A8680]">/ {FEATURED_INFO.duration} days</span>
                  </div>
                  <p className="text-sm text-[#8A8680]">
                    One-time payment per listing. Automatically expires after {FEATURED_INFO.duration} days.
                  </p>
                </div>
                
                <div className="md:flex-1">
                  <ul className="space-y-2.5">
                    {FEATURED_INFO.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5 text-sm">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 shrink-0" />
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
      <section className="py-20 padded max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <Badge 
            variant="outline" 
            className="mb-4 border-[#C9A84C]/20 text-[#C9A84C] bg-[#C9A84C]/5"
          >
            Common Questions
          </Badge>
          <h2 className="font-serif text-3xl md:text-4xl text-[#F0EDE6]">
            Everything you need to know
          </h2>
        </div>

        <FAQ />
      </section>

      {/* CTA Section */}
      <section className="py-20 padded border-t border-white/5 bg-gradient-to-b from-transparent to-[#C9A84C]/5">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-[#F0EDE6] mb-4">
            Ready to start listing?
          </h2>
          <p className="text-[#8A8680] mb-8">
            Join hundreds of agents and landlords already using WaziRent.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              asChild
              size="lg"
              className="bg-[#C9A84C] hover:bg-[#E2C47A] text-[#0F0F0F] px-8"
            >
              <Link href={session ? "/dashboard/subscription" : "/sign-up"}>
                {session ? "View Dashboard" : "Get Started"}
              </Link>
            </Button>
            <Button 
              asChild
              variant="outline"
              size="lg"
              className="border-white/10 text-[#F0EDE6] hover:bg-white/5 hover:border-[#C9A84C]/30"
            >
              <Link href="/contact">Contact Sales</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

