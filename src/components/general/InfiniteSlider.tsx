"use client";

import React from "react";
import { motion } from "framer-motion";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const IMAGES = [
  "/trust1.png",
  "/trust2.jpg",
  "/trust3.png",
  "/trust4.jpg",
  "/trust5.png",
  "/trust6.jpg",
];

export const InfiniteSlider = () => {
  const slides = [...IMAGES, ...IMAGES, ...IMAGES];

  return (
    <div className="relative w-full overflow-hidden py-4">
      <div className="flex w-max group">
        <motion.div
          className="flex gap-6 animate-infinite-scroll group-hover:[animation-play-state:paused]"
          initial={{ x: 0 }}
          animate={{ x: "-33.33%" }}
          transition={{
            duration: 50,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {slides.map((src, idx) => (
            <div 
              key={idx} 
              className="w-[300px] md:w-[420px] shrink-0 overflow-hidden rounded-xl border border-white/5 shadow-2xl transition-all duration-700"
            >
              <AspectRatio ratio={4/3}>
                <img
                  src={src}
                  alt="WaziRent Luxury Property"
                  className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-105"
                />
              </AspectRatio>
            </div>
          ))}
        </motion.div>
      </div>
      
      {/* Edge Fades using your Charcoal background */}
      <div className="absolute inset-y-0 left-0 w-24 md:w-56 bg-linear-to-r from-[#0F0F0F] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 md:w-56 bg-linear-to-l from-[#0F0F0F] to-transparent z-10 pointer-events-none" />
    </div>
  );
};
