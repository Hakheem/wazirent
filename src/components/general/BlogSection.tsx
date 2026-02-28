"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Calendar, User, ChevronRight } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const BLOGS = [
  {
    id: 1,
    category: "Market Insights",
    title: "Why Kilimani remains the top choice for Expats in 2026",
    excerpt: "Analyzing the infrastructure shifts and lifestyle amenities making Kilimani a resilient investment hub.",
    author: "WaziRent Research",
    date: "Feb 12, 2026",
    image: "https://images.unsplash.com/photo-1545324418-f1d3c5b53574?q=80&w=2070",
    slug: "kilimani-investment-2026"
  },
  {
    id: 2,
    category: "Buying Guide",
    title: "Understanding Land Title Deeds in Kenya: A Checklist",
    excerpt: "Avoid the pitfalls of property acquisition with our comprehensive guide to verifying titles and boundaries.",
    author: "Legal Team",
    date: "Feb 05, 2026",
    image: "https://images.unsplash.com/photo-1582408921715-18e7806365c1?q=80&w=2070",
    slug: "land-title-checklist-kenya"
  },
  {
    id: 3,
    category: "Interior Design",
    title: "5 Modern African Interior Trends for 2026",
    excerpt: "Blending traditional craft with contemporary minimalism to elevate your luxury apartment’s aesthetic.",
    author: "Sarah J.",
    date: "Jan 28, 2026",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2070",
    slug: "interior-trends-2026"
  },
  {
    id: 4,
    category: "Investment",
    title: "The Rise of Short-Let Apartments in Westlands",
    excerpt: "Exploring the yield potential of serviced apartments in Nairobi's commercial heartbeat.",
    author: "John Doe",
    date: "Jan 15, 2026",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2070",
    slug: "westlands-short-let-rise"
  }
];

export default function BlogSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Progress bar logic linked to horizontal scroll
  const { scrollXProgress } = useScroll({
    container: containerRef,
  });

  const scaleX = useSpring(scrollXProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <section className="py-24 wr-bg-section border-t border-white/5 overflow-hidden">
      <div className="padded mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                Insights & Journal
              </span>
            </div>
            <h2 className="font-serif font-light text-[#F0EDE6] leading-[1.08]
                           text-3xl md:text-4xl lg:text-[46px] uppercase">
              Knowledge to <br /> <em className="text-gold-shimmer not-italic">Elevate</em> your lifestyle
            </h2>
          </div>
          
          <Link 
            href="/blog" 
            className="group flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-white/60 hover:text-[#C9A84C] transition-colors"
          >
            View All Articles <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Scrollable Container */}
        <div 
          ref={containerRef}
          className="flex gap-6 overflow-x-auto pb-12 scrollbar-hide snap-x snap-mandatory 
                     lg:cursor-grab lg:active:cursor-grabbing"
        >
          {BLOGS.map((post) => (
            <motion.div 
              key={post.id}
              className="min-w-[85vw] md:min-w-[45vw] lg:min-w-[calc(33.333%-16px)] xl:min-w-[calc(33.333%-16px)] 2xl:min-w-[22vw] snap-start group"
            >
              <Link href={`/blog/${post.slug}`} className="block">
                <div className="relative overflow-hidden rounded-sm mb-6">
                  <AspectRatio ratio={16 / 10}>
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                    
                    <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-[#C9A84C] font-sans text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 border border-white/10 rounded-sm">
                      {post.category}
                    </span>
                  </AspectRatio>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-[#5A5750]">
                    <span className="flex items-center gap-2"><Calendar size={12} strokeWidth={2.5} /> {post.date}</span>
                    <span className="flex items-center gap-2"><User size={12} strokeWidth={2.5} /> {post.author}</span>
                  </div>

                  <h3 className="font-sans text-xl md:text-2xl font-semibold text-[#F0EDE6] leading-snug group-hover:text-[#C9A84C] transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="font-sans text-sm font-light text-[#8A8680] leading-relaxed line-clamp-2 max-w-sm">
                    {post.excerpt}
                  </p>

                  <div className="pt-2 flex items-center gap-2 text-[#C9A84C] font-sans text-[11px] font-bold uppercase tracking-tighter opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    Read Article <ArrowUpRight size={14} />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Dynamic Progress Line */}
        <div className="w-full h-px bg-white/5 relative mt-4">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-[#C9A84C] origin-left" 
            style={{ scaleX }}
          />
        </div>
      </div>
    </section>
  );
}


