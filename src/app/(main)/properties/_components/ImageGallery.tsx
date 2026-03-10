"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

interface ImageGalleryProps {
  images: string[];
  title: string;
}

const SCROLLBAR_STYLE = ".wazi-thumbs::-webkit-scrollbar { display: none; }";

export default function ImageGallery({ images, title }: ImageGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx]   = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft]   = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const thumbsRef    = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeImages = images && images.length > 0 ? images : [];
  const hasImages  = safeImages.length > 0;

  // ── scroll fade state ──────────────────────────────────────────────────────
  const updateScrollState = () => {
    const el = thumbsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    const el = thumbsRef.current;
    if (!el) return;
    // Small delay so layout is settled before measuring
    const t = setTimeout(updateScrollState, 50);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      clearTimeout(t);
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeImages.length]);

  // auto-scroll active thumb into view
  useEffect(() => {
    const el = thumbsRef.current;
    if (!el) return;
    const thumb = el.children[selectedIndex] as HTMLElement | undefined;
    if (thumb) thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [selectedIndex]);

  function openLightbox(idx: number) { setLightboxIdx(idx); setLightboxOpen(true); }
  function closeLightbox() { setLightboxOpen(false); }
  function prev() { setLightboxIdx((i) => (i - 1 + safeImages.length) % safeImages.length); }
  function next() { setLightboxIdx((i) => (i + 1) % safeImages.length); }

  const onKey = useCallback((e: KeyboardEvent) => {
    if (!lightboxOpen) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen]);

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  if (!hasImages) {
    return (
      <div className="w-full h-[420px] rounded-[10px] bg-[#141414] border border-white/[0.06] flex items-center justify-center">
        <p className="font-sans text-[13px] text-[#3A3A3A]">No photos uploaded yet.</p>
      </div>
    );
  }

  return (
    <>
      <style>{SCROLLBAR_STYLE}</style>

      <div ref={containerRef} className="space-y-3">

        {/* ── Main image — fixed height, object-cover so it fills properly ── */}
        <div
          className="relative w-full h-[380px] md:h-[450px] max-h-[75vh] rounded-[10px] overflow-hidden cursor-pointer group bg-[#141414]"
          onClick={() => openLightbox(selectedIndex)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeImages[selectedIndex]}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

          {/* Counter */}
          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm px-2.5 py-1.5 rounded-[4px]">
            <span className="font-sans text-[11px] text-white">{selectedIndex + 1} / {safeImages.length}</span>
          </div>

          {/* View all hint */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2.5 py-1.5 rounded-[4px] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Maximize2 size={12} className="text-white" />
            <span className="font-sans text-[11px] text-white font-medium">
              View all {safeImages.length} photo{safeImages.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* ── Thumbnail   */}
        {safeImages.length > 1 && (
          <div className="relative">

            {/* Left fade + scroll */}
            <AnimatePresence>
              {canScrollLeft && (
                <motion.button
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={() => thumbsRef.current?.scrollBy({ left: -260, behavior: "smooth" })}
                  className="absolute left-0 top-0 bottom-1 z-20 flex items-center justify-start pl-1 w-12 cursor-pointer"
                  style={{ background: "linear-gradient(to right, #0F0F0F 55%, transparent)" }}
                >
                  <ChevronLeft size={16} className="text-[#C9A84C]" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Right fade + scroll */}
            <AnimatePresence>
              {canScrollRight && (
                <motion.button
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={() => thumbsRef.current?.scrollBy({ left: 260, behavior: "smooth" })}
                  className="absolute right-0 top-0 bottom-1 z-20 flex items-center justify-end pr-1 w-12 cursor-pointer"
                  style={{ background: "linear-gradient(to left, #0F0F0F 55%, transparent)" }}
                >
                  <ChevronRight size={16} className="text-[#C9A84C]" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Scrollable row */}
            <div
              ref={thumbsRef}
              className="wazi-thumbs flex gap-2 overflow-x-auto pb-1 snap-x"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none", flexWrap: "nowrap" }}
            >
              {safeImages.map((src, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedIndex(idx)}
                  className={`relative snap-start rounded-[6px] overflow-hidden bg-[#141414] border-2 transition-all duration-200 cursor-pointer ${idx === selectedIndex ? "border-[#C9A84C] ring-2 ring-[#C9A84C]/20" : "border-white/[0.06] hover:border-white/20 opacity-50 hover:opacity-100"}`}
                  style={{
                    // Mobile: fixed 80px. Desktop (lg+): fill 1/6 of container width minus 5 gaps of 8px each
                    // We use a CSS custom-property trick via inline style, falling back to 80px
                    minWidth: "80px",
                    width: "clamp(80px, calc((100cqw - 40px) / 6), 160px)",
                    aspectRatio: "4 / 3",
                    flexShrink: 0,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${title} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  {idx === selectedIndex && <div className="absolute inset-0 bg-[#C9A84C]/10" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Lightbox ───────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[200] bg-black/96 flex items-center justify-center"
            onClick={closeLightbox}
          >
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-5xl mx-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative rounded-[6px] overflow-hidden flex items-center justify-center" style={{ maxHeight: "80vh" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeImages[lightboxIdx]}
                  alt={`${title} — photo ${lightboxIdx + 1}`}
                  className="max-w-full max-h-[78vh] object-contain rounded-[6px]"
                />
              </div>
              <p className="absolute -bottom-8 left-1/2 -translate-x-1/2 font-sans text-[12px] text-white/40 whitespace-nowrap">
                {lightboxIdx + 1} / {safeImages.length}
              </p>
            </motion.div>

            {safeImages.length > 1 && (
              <button onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 flex items-center justify-center cursor-pointer transition-all duration-150">
                <ChevronLeft size={20} className="text-white" />
              </button>
            )}
            {safeImages.length > 1 && (
              <button onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 flex items-center justify-center cursor-pointer transition-all duration-150">
                <ChevronRight size={20} className="text-white" />
              </button>
            )}
            <button onClick={closeLightbox} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 flex items-center justify-center cursor-pointer transition-all duration-150">
              <X size={16} className="text-white" />
            </button>

            {safeImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 max-w-md overflow-x-auto px-2" style={{ scrollbarWidth: "none" }} onClick={(e) => e.stopPropagation()}>
                {safeImages.map((src, i) => (
                  <button key={i} onClick={() => setLightboxIdx(i)} className="relative shrink-0 w-12 h-8 rounded-[3px] overflow-hidden cursor-pointer transition-all duration-150" style={{ opacity: i === lightboxIdx ? 1 : 0.45, outline: i === lightboxIdx ? "2px solid #C9A84C" : "none", outlineOffset: "1px" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

