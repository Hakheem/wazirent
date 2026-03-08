"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Maximize2, ChevronsRight } from "lucide-react";

interface ImageGalleryProps {
  images: string[];
  title: string;
}

export default function ImageGallery({ images, title }: ImageGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showScrollHint, setShowScrollHint] = useState(true);

  // Always have something to show
  const safeImages = images && images.length > 0 ? images : [];
  const hasImages = safeImages.length > 0;

  function openLightbox(idx: number) {
    setLightboxIdx(idx);
    setLightboxOpen(true);
  }
  function closeLightbox() {
    setLightboxOpen(false);
  }
  function prev() {
    setLightboxIdx((i) => (i - 1 + safeImages.length) % safeImages.length);
  }
  function next() {
    setLightboxIdx((i) => (i + 1) % safeImages.length);
  }

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [lightboxOpen]
  );

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  // Hide scroll hint after 3 seconds
  useEffect(() => {
    if (safeImages.length <= 4) return;
    const timer = setTimeout(() => setShowScrollHint(false), 3000);
    return () => clearTimeout(timer);
  }, [safeImages.length]);

  // ── No images state ──────────────────────────────────────────────────────────
  if (!hasImages) {
    return (
      <div
        className="w-full h-[420px] rounded-[10px] bg-[#141414] border border-white/[0.06]
                      flex items-center justify-center"
      >
        <p className="font-sans text-[13px] text-[#3A3A3A]">No photos uploaded yet.</p>
      </div>
    );
  }

  return (
    <>
      {/* ── Gallery grid ─────────────────────────────────────────────────────── */}
      {/* Main image with thumbnails below */}
      <div className="space-y-3">
        {/* Main image */}
        <div
          className="relative w-full rounded-[10px] overflow-hidden cursor-pointer group bg-[#141414]"
          style={{ maxHeight: "80vh" }}
          onClick={() => openLightbox(selectedIndex)}
        >
          <div className="relative w-full h-full" style={{ maxHeight: "80vh" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeImages[selectedIndex]}
              alt={title}
              className="w-full h-full object-contain transition-transform duration-500
                       group-hover:scale-[1.02]"
            />
          </div>
          {/* Dark gradient overlay */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent
                          pointer-events-none"
          />

          {/* Image counter */}
          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm px-2.5 py-1.5 rounded-[4px]">
            <span className="font-sans text-[11px] text-white">
              {selectedIndex + 1} / {safeImages.length}
            </span>
          </div>

          {/* "View all" hint */}
          <div
            className="absolute bottom-3 left-3 flex items-center gap-1.5
                          bg-black/50 backdrop-blur-sm px-2.5 py-1.5 rounded-[4px]
                          opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <Maximize2 size={12} className="text-white" />
            <span className="font-sans text-[11px] text-white font-medium">
              View all {safeImages.length} photo{safeImages.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Thumbnails - Horizontal scroll on mobile, grid on desktop */}
        <div className="relative">
          {/* Scroll hint for mobile */}
          <AnimatePresence>
            {showScrollHint && safeImages.length > 4 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute -top-8 left-1/2 -translate-x-1/2 z-20 lg:hidden
                         bg-black/70 backdrop-blur-sm border border-white/10 
                         rounded-full px-3 py-1.5 flex items-center gap-1.5"
              >
                <ChevronsRight size={12} className="text-[#C9A84C]" />
                <span className="font-sans text-[9px] font-medium uppercase tracking-wider text-white/90">
                  Swipe to see more
                </span>
                <ChevronLeft size={12} className="text-[#C9A84C]" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Gradient overlays for mobile */}
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#0F0F0F] to-transparent z-10 pointer-events-none lg:hidden" />
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#0F0F0F] to-transparent z-10 pointer-events-none lg:hidden" />

          {/* Thumbnails container */}
          <div
            className="flex lg:grid lg:grid-cols-4 xl:grid-cols-5 gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {safeImages.map((src, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                className={`relative flex-shrink-0 w-24 lg:w-auto aspect-[4/3] rounded-[6px] overflow-hidden bg-[#141414] 
                         border-2 transition-all duration-200 cursor-pointer snap-start
                ${
                  idx === selectedIndex
                    ? "border-[#C9A84C] ring-2 ring-[#C9A84C]/20 scale-[1.02]"
                    : "border-white/[0.06] hover:border-white/20"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${title} - thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === selectedIndex && <div className="absolute inset-0 bg-[#C9A84C]/10" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Lightbox ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[200] bg-black/96 flex items-center justify-center"
            onClick={closeLightbox}
          >
            {/* Image */}
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-5xl mx-6 max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="relative rounded-[6px] overflow-hidden flex items-center justify-center"
                style={{ maxHeight: "80vh" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeImages[lightboxIdx]}
                  alt={`${title} — photo ${lightboxIdx + 1}`}
                  className="max-w-full max-h-[78vh] object-contain rounded-[6px]"
                />
              </div>
              {/* Counter */}
              <p
                className="absolute -bottom-8 left-1/2 -translate-x-1/2
                            font-sans text-[12px] text-white/40 whitespace-nowrap"
              >
                {lightboxIdx + 1} / {safeImages.length}
              </p>
            </motion.div>

            {/* Prev */}
            {safeImages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full
                           bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10
                           flex items-center justify-center cursor-pointer transition-all duration-150"
              >
                <ChevronLeft size={20} className="text-white" />
              </button>
            )}

            {/* Next */}
            {safeImages.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full
                           bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10
                           flex items-center justify-center cursor-pointer transition-all duration-150"
              >
                <ChevronRight size={20} className="text-white" />
              </button>
            )}

            {/* Close */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 w-10 h-10 rounded-full
                         bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10
                         flex items-center justify-center cursor-pointer transition-all duration-150"
            >
              <X size={16} className="text-white" />
            </button>

            {/* Thumbnail strip */}
            {safeImages.length > 1 && (
              <div
                className="absolute bottom-4 left-1/2 -translate-x-1/2
                              flex gap-1.5 max-w-md overflow-x-auto px-2"
                onClick={(e) => e.stopPropagation()}
              >
                {safeImages.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setLightboxIdx(i)}
                    className="relative shrink-0 w-12 h-8 rounded-[3px] overflow-hidden cursor-pointer
                               transition-all duration-150"
                    style={{
                      opacity: i === lightboxIdx ? 1 : 0.45,
                      outline: i === lightboxIdx ? "2px solid #C9A84C" : "none",
                      outlineOffset: "1px",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hide scrollbar styles */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </>
  );
}

