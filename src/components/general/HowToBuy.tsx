"use client";

import { Fragment, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  KeyRound,
  Search,
} from "lucide-react";
import Container from "../layout/Container";

const STEPS = [
  {
    id: 1,
    label: "Discover",
    icon: Search,
    title: "Find What You're Actually Looking For",
    description:
      "Browse thousands of verified listings across Kenya and East Africa. Every listing approved before it goes live — accurate photos, real prices, no ghosts.",
    bullets: [
      "Verified listings — accurate photos, real prices",
      "Advanced filters: location, type, budget, size",
      "Save favourites and compare side by side",
    ],
    image: "/wazirent_search.jpeg",
  },
  {
    id: 2,
    label: "Schedule Visit",
    icon: Calendar,
    title: "Connect Directly. View on Your Terms.",
    description:
      "No middlemen, no delays. Submit interest in seconds and the verified agent receives it instantly. Most clients hear back within the hour.",
    bullets: [
      "Direct agent contact — no third-party delays",
      "Flexible scheduling around your calendar",
      "Virtual tours available on select listings",
    ],
    image: "/viewing.avif",
  },
  {
    id: 3,
    label: "Transact",
    icon: FileCheck,
    title: "Full Clarity, Zero Regrets",
    description:
      "Your agent walks you through every stage — offer, negotiation, due diligence, and final signing — with transparent pricing and no surprises.",
    bullets: [
      "Agent guidance from offer letter to title deed",
      "Transparent pricing — no hidden fees",
      "Legal and documentation support included",
    ],
    image: "/transact.png",
  },
  {
    id: 4,
    label: "Move In",
    icon: KeyRound,
    title: "The Keys Are Yours.",
    description:
      "From your first apartment in Kilimani to a family home in Karen — over 2,400 successful connections made and counting. We stay with you after handover.",
    bullets: [
      "Join 2,400+ who found their perfect property here",
      "Post-purchase support from your dedicated agent",
      "List your property when you're ready to grow",
    ],
    image: "/keys_handoff.avif",
  },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const panelVariants: Variants = {
  enter: {},
  center: { transition: { staggerChildren: 0.06 } },
  exit: { transition: { staggerChildren: 0.02 } },
};

const lineVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: 24 * direction }),
  center: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
  exit: (direction: number) => ({
    opacity: 0,
    x: -18 * direction,
    transition: { duration: 0.2 },
  }),
};

const wipeVariants: Variants = {
  enter: (direction: number) => ({
    clipPath: direction > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
    scale: 1.08,
  }),
  center: {
    clipPath: "inset(0% 0% 0% 0%)",
    scale: 1,
    zIndex: 1,
    transition: { duration: 0.75, ease: EASE },
  },
  exit: { opacity: 0.99, zIndex: 0, transition: { duration: 0.75 } },
};

const fadeVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, zIndex: 1 },
  exit: { opacity: 0, zIndex: 0 },
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function HowToBuy() {
  const [[activeStep, direction], setState] = useState<[number, number]>([0, 1]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = useReducedMotion();
  const step = STEPS[activeStep];
  const StepIcon = step.icon;

  const goTo = (index: number, dir = index >= activeStep ? 1 : -1) =>
    setState([(index + STEPS.length) % STEPS.length, dir]);
  const nextStep = () => goTo(activeStep + 1, 1);
  const prevStep = () => goTo(activeStep - 1, -1);

  const onTabKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const dir = event.key === "ArrowRight" ? 1 : -1;
    const next = (activeStep + dir + STEPS.length) % STEPS.length;
    goTo(next, dir);
    tabs.current[next]?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="how-to-buy-heading"
        className="w-full overflow-hidden py-20 lg:py-28"
      >
        <Container className="mx-auto">
          {/* Left-aligned Header + Stepper Rail */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease: EASE }}
            className=""
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2
                  id="how-to-buy-heading"
                  className="max-w-2xl font-serif text-3xl uppercase leading-[1.08] tracking-[-0.02em] text-ink md:text-4xl"
                >
                  The seamless way to{" "}
                  <span className="font-semibold">buy, rent or own</span>{" "}
                  <em className="not-italic">property</em>
                </h2>
              </div>
            </div>

            {/* Horizontal left-aligned step tabs with progress lines between them */}
            <div
              role="tablist"
              aria-label="Steps"
              className="mt-12 grid grid-cols-2 gap-x-4 gap-y-2 sm:flex sm:items-center sm:gap-0"
            >
              {STEPS.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeStep === index;
                const isDone = index < activeStep;
                const isLineFilled = index < activeStep;

                return (
                  <Fragment key={item.id}>
                    <button
                      ref={(el) => {
                        tabs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`step-tab-${item.id}`}
                      aria-selected={isActive}
                      aria-controls="step-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => goTo(index)}
                      onKeyDown={onTabKeyDown}
                      className={`group relative flex w-fit shrink-0 cursor-pointer items-center gap-3 px-1 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${
                        isActive ? "text-ink" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isActive
                            ? "border-brand bg-brand text-white"
                            : isDone
                              ? "border-brand bg-surface text-brand"
                              : "border-line bg-surface text-ink-muted group-hover:border-brand/50 group-hover:text-brand"
                        }`}
                      >
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0">
                        <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                          {pad(item.id)}
                        </span>
                        <span className="block truncate font-sans text-xs font-semibold uppercase tracking-[0.08em]">
                          {item.label}
                        </span>
                      </div>
                    </button>

                    {/* Progress line connector between tabs */}
                    {index < STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="mx-3 hidden h-px flex-1 overflow-hidden bg-line sm:block lg:mx-5"
                      >
                        <motion.div
                          className="h-full origin-left bg-brand"
                          initial={false}
                          animate={{ scaleX: isLineFilled ? 1 : 0 }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.5,
                            ease: EASE,
                          }}
                        />
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </motion.div>

          {/* Split Editorial Workspace */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
            id="step-panel"
            role="tabpanel"
            aria-labelledby={`step-tab-${step.id}`}
            className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-stretch lg:justify-between lg:gap-16"
          >
            {/* Left column: copy & bullets + chevrons */}
            <div className="relative flex w-full max-w-lg flex-col shrink-0">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-[80%] select-none font-serif text-[6.5rem] leading-none text-ink opacity-[0.05]"
              >
                {pad(step.id)}
              </span>

              <div className="relative flex-1">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={activeStep}
                    custom={direction}
                    variants={panelVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <motion.div
                      custom={direction}
                      variants={lineVariants}
                      className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand"
                    >
                      <StepIcon size={14} />
                      <span>
                        Step {pad(step.id)} — {step.label}
                      </span>
                    </motion.div>

                    <motion.h3
                      custom={direction}
                      variants={lineVariants}
                      className="font-serif text-[28px] leading-[1.12] tracking-tight text-ink md:text-[34px]"
                    >
                      {step.title}
                    </motion.h3>

                    <motion.p
                      custom={direction}
                      variants={lineVariants}
                      className="mt-5 font-sans text-sm leading-[1.8] text-ink-muted"
                    >
                      {step.description}
                    </motion.p>

                    <ul
                      className="mt-6 space-y-3.5"
                      aria-label={`Key points for ${step.label}`}
                    >
                      {step.bullets.map((bullet) => (
                        <motion.li
                          key={bullet}
                          custom={direction}
                          variants={lineVariants}
                          className="flex items-center gap-3"
                        >
                          <span
                            aria-hidden="true"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-brand"
                          >
                            <Check size={13} strokeWidth={2.5} />
                          </span>
                          <span className="font-sans text-[13px] font-medium leading-snug text-ink-soft">
                            {bullet}
                          </span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Chevrons hug the bottom of the left column */}
              <div className="mt-8 flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  aria-label="Previous step"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-brand hover:text-brand active:scale-95"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  aria-label="Next step"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-brand hover:text-brand active:scale-95"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Right column: compact image pushed all the way to the end */}
            <div className="flex w-full items-center justify-end lg:flex-1 lg:pl-12 xl:pl-20">
              <div className="relative aspect-[16/10] w-full max-w-[540px] overflow-hidden rounded-[8px] border border-line bg-surface lg:max-h-[380px]">
                <AnimatePresence initial={false} custom={direction}>
                  <motion.div
                    key={activeStep}
                    custom={direction}
                    variants={reduceMotion ? fadeVariants : wipeVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="absolute inset-0"
                  >
                    <Image
                      src={step.image}
                      alt={step.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 540px"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2.5 rounded-[4px] border border-line bg-surface/90 px-3.5 py-2 backdrop-blur-md">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                    {pad(step.id)}
                  </span>
                  <span className="h-3 w-px bg-line" />
                  <span className="font-sans text-xs font-medium text-ink">
                    {step.label}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </Container>
      </section>
    </MotionConfig>
  );
}


