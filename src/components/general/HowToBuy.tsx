"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Search,
  Calendar,
  FileCheck,
  KeyRound,
} from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const STEPS = [
  {
    id: 1,
    label: "Discover",
    icon: Search,
    title: "Find What You're Actually Looking For",
    description: "Browse thousands of verified listings across Kenya and East Africa. Every listing approved before it goes live — accurate photos, real prices, no ghosts.",
    bullets: [
      "Verified listings — accurate photos, real prices",
      "Advanced filters: location, type, budget, size",
      "Save favourites and compare side by side",
    ],
    image: "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?q=80&w=2070",
  },
  {
    id: 2,
    label: "Schedule Visit",
    icon: Calendar,
    title: "Connect Directly. View on Your Terms.",
    description: "No middlemen, no delays. Submit interest in seconds and the verified agent receives it instantly. Most clients hear back within the hour.",
    bullets: [
      "Direct agent contact — no third-party delays",
      "Flexible scheduling around your calendar",
      "Virtual tours available on select listings",
    ],
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2070",
  },
  {
    id: 3,
    label: "Transact",
    icon: FileCheck,
    title: "Full Clarity, Zero Regrets",
    description: "Your agent walks you through every stage — offer, negotiation, due diligence, and final signing — with transparent pricing and no surprises.",
    bullets: [
      "Agent guidance from offer letter to title deed",
      "Transparent pricing — no hidden fees",
      "Legal and documentation support included",
    ],
    image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=2070",
  },
  {
    id: 4,
    label: "Move In",
    icon: KeyRound,
    title: "The Keys Are Yours.",
    description: "From your first apartment in Kilimani to a family home in Karen — over 2,400 successful connections made and counting. We stay with you after handover.",
    bullets: [
      "Join 2,400+ who found their perfect property here",
      "Post-purchase support from your dedicated agent",
      "List your property when you're ready to grow",
    ],
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070",
  },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HowToBuy() {
  const [activeStep, setActiveStep] = useState(0);

  const nextStep = () => setActiveStep((prev) => (prev + 1) % STEPS.length);
  const prevStep = () => setActiveStep((prev) => (prev - 1 + STEPS.length) % STEPS.length);

  return (
    <section
      aria-labelledby="how-to-buy-heading"
      className="py-24 wr-bg-section overflow-hidden"
    >
      <div className="padded mx-auto">

        {/* ── Header ── */}
        <div className="flex flex-col text-center justify-between gap-10 mb-16">

          <div>
            <div className="flex items-center  justify-center gap-3 mb-8">
              <span className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                Our Process
              </span>
              <span className="w-8 h-px bg-[#C9A84C]" />
            </div>

            <h2
              id="how-to-buy-heading"
              className="font-serif font-light text-[#F0EDE6] leading-[1.08]
                         text-3xl md:text-4xl lg:text-5xl max-w-2xl mx-auto uppercase mb-4 md:mb-6 "
            >
               The seamless way to 
              <em className="text-gold-shimmer not-italic">{' '}buy,{' '} <br className='hidden md:flex' />rent or own</em> property
            </h2>
          </div>

          {/* ── Steps with Separators ── */}
          <div className="relative flex justify-between items-center w-full my-12 shrink-0 max-w-4xl mx-auto">
            <div 
              className="absolute top-[35px] left-[10%] right-[10%] h-px border-t border-dashed border-white/20 -z-0" 
              aria-hidden="true"
            />
          
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === index;
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveStep(index)}
                  aria-label={`Step ${step.id}: ${step.label}`}
                  aria-selected={isActive}
                  className="relative z-10 flex flex-col items-center gap-3 cursor-pointer group"
                >
                  <div
                    className="p-6 rounded-full flex items-center justify-center transition-all duration-300"
                    style={{
                      background: isActive ? "#C9A84C" : "rgba(15,15,15,1)",
                      border:     isActive ? "none"    : "1px solid rgba(255,255,255,0.1)",
                      color:      isActive ? "#0F0F0F" : "rgba(255,255,255,0.3)",
                      transform:  isActive ? "scale(1.12)" : "scale(1)",
                      boxShadow:  isActive ? "0 0 22px rgba(201,168,76,0.35)" : "none",
                    }}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.5 : 1.5} />
                  </div>
                  <span
                    className="font-sans text-[10px] font-semibold uppercase
                               tracking-[0.14em] text-center leading-tight
                               transition-colors duration-200"
                    style={{ color: isActive ? "#C9A84C" : "rgba(255,255,255,0.28)" }}
                  >
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Main Content Card ── */}
        <div className="wr-bg-card border border-white/[0.06] rounded-md relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12  items-stretch">

            {/* Image */}
            <div className="relative overflow-hidden rounded-lg p-4 md:p-8 lg:p-10 shadow-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  <AspectRatio ratio={4 / 3}>
                    <Image
                      src={STEPS[activeStep].image}
                      alt={STEPS[activeStep].title}
                      fill
                      className="object-cover rounded-lh "
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </AspectRatio>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Content */}
            <div className="relative flex flex-col justify-center p-4 md:p-6 lg:p-8 ">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="space-y-6"
                >
                  <h3 className="font-serif font-normal h-text
                                 text-[28px] md:text-[34px] leading-[1.1] tracking-tight">
                    {STEPS[activeStep].title}
                  </h3>

                  <p className="font-sans text-[14px] font-light p-text leading-[1.85] max-w-md">
                    {STEPS[activeStep].description}
                  </p>

                  {/* Bullets */}
                  <ul
                    className="space-y-3.5"
                    aria-label={`Key points for ${STEPS[activeStep].label}`}
                  >
                    {STEPS[activeStep].bullets.map((bullet) => (
                      <li key={bullet} className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                                     bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.3)]"
                        >
                          <Check size={12} stroke="#C9A84C" strokeWidth={2.5} />
                        </span>
                        <span className="font-sans text-[13px] font-medium text-[#D8D4CC] leading-snug">
                          {bullet}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {/* Nav arrows */}
              <div className="flex w-full items-center gap-4 mt-12 mb-4 md:mb-0 ">
                <button
                  onClick={prevStep}
                  aria-label="Previous step"
                  className="w-10 h-10 rounded-full flex items-center justify-center
                             bg-[#C9A84C] text-[#0F0F0F]
                             hover:bg-[#E2C47A] active:scale-95
                             transition-all duration-200 cursor-pointer shadow-lg"
                >
                  <ChevronLeft size={24} strokeWidth={2.5} />
                </button>
                <button
                  onClick={nextStep}
                  aria-label="Next step"
                  className="w-10 h-10 rounded-full flex items-center justify-center
                             bg-[#C9A84C] text-[#0F0F0F]
                             hover:bg-[#E2C47A] active:scale-95
                             transition-all duration-200 cursor-pointer shadow-lg"
                >
                  <ChevronRight size={24} strokeWidth={2.5} />
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

