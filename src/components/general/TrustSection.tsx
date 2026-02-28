"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { InfiniteSlider } from "./InfiniteSlider";

const STATS = [
  { value: "112+",  label: "Homes Sold"          },
  { value: "309",  label: "Happy Clients"      },
  { value: "98%",   label: "Client Satisfaction"  },
  { value: "999+",  label: "Positve Reviews"     },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

// ─── Component ────────────────────────────────────────────────────────────────

export default function TrustSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView     = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="trust-heading"
      className="wr-bg py-24 lg:pt-32 lg:pb-8 overflow-hidden"
    >
      {/* ── Main content ── */}
      <div className="padded mx-auto mb-20">
 <div className="flex items-center gap-3 mb-10">
              <span className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                Our Impact
              </span>
            </div>


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center justfy-start">
          {/* Left: headline */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, ease: EASE_OUT }}
          >

            <h2
              id="trust-heading"
              className="font-serif font-light text-[#F0EDE6] leading-[1.06]
                         text-4xl md:text-5xl lg:text-[3.5rem] uppercase"
            >
              Built on <em className="text-gold-shimmer not-italic">trust</em> &amp;<br />
              focused on your{" "}
              <em className="text-gold-shimmer not-italic">future</em>
            </h2>
          </motion.div>

          {/* Right: copy + stats */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
            className="space-y-10 lg:pt-2"
          >
            <p className="font-sans text-[16px] font-light text-[#8A8680] leading-[1.8] max-w-lg">
              We guide you through every step of your real estate journey across Kenya
              and East Africa, reliable service, transparent advice, and lasting value
              from first enquiry to final signature.
            </p>

            {/* Stats */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-8"
              aria-label="Platform statistics"
            >
              {STATS.map(({ value, label }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.08, ease: EASE_OUT }}
                  className="flex flex-col gap-1.5"
                >
                  <span
                    className=" text-3xl font-medium text-[#C9A84C] leading-none"
                    aria-label={`${value} ${label}`}
                  >
                    {value}
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5A5750] font-medium">
                    {label}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="padded mx-auto mb-14">
        <div className="border-t border-white/[0.05]" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.7, delay: 0.35, ease: EASE_OUT }}
      >
        <InfiniteSlider />
      </motion.div>
    </section>
  );
}