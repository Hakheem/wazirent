"use client";

import React from "react";
import { motion } from "framer-motion";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
  "https://images.unsplash.com/photo-1600566753190-17f0bb2a6c3e",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
  "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68",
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
