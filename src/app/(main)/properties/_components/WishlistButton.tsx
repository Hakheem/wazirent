"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";

interface WishlistButtonProps {
  id:        string;
  className?: string;
}

export default function WishlistButton({ id, className = "" }: WishlistButtonProps) {
  // Prevent SSR hydration mismatch — localStorage isn't available on server
  const [mounted, setMounted] = useState(false);
  const { has, toggle }       = useWishlistStore();

  useEffect(() => setMounted(true), []);

  const isWished = mounted && has(id);

  return (
    <motion.button
      type="button"
      aria-label={isWished ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.85 }}
      className={`w-9 h-9 rounded-full bg-[#1E1E1E]/40 backdrop-blur-md border border-white/10
                  flex items-center justify-center cursor-pointer
                  hover:bg-black/40 transition-all duration-300 group/heart ${className}`}
    >
      <Heart
        size={16}
        strokeWidth={isWished ? 2 : 1.8}
        className={`transition-all duration-300 ${
          isWished
            ? "fill-[#C9A84C] text-[#C9A84C] scale-110"
            : "text-white/70 group-hover/heart:text-[#C9A84C]"
        }`}
      />
    </motion.button>
  );
}

