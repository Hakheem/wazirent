"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";

interface WishlistButtonProps {
  id: string;
  className?: string;
}

export default function WishlistButton({ id, className = "" }: WishlistButtonProps) {
  const [mounted, setMounted] = useState(false);
  const { has, toggle } = useWishlistStore();

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isWished = mounted && has(id);

  return (
    <motion.button
      type="button"
      aria-label={isWished ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      className={`group/heart flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-surface/90 shadow-xs backdrop-blur-md transition-colors hover:border-gold-ink ${className}`}
    >
      <Heart
        size={16}
        strokeWidth={isWished ? 2 : 1.75}
        className={`transition-colors ${
          isWished
            ? "fill-gold-ink text-gold-ink"
            : "text-ink-muted group-hover/heart:text-gold-ink"
        }`}
      />
    </motion.button>
  );
}
