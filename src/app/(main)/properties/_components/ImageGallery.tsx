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
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const thumbsRef = useRef<HTMLDivElement>(null);

  const safeImages = images && images.length > 0 ? images : [];

  const updateScrollState = () => {
    const el = thumbsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    const el = thumbsRef.current;
    if (!el) return;
    const t = setTimeout(updateScrollState, 50);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      clearTimeout(t);
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [safeImages.length]);

  useEffect(() => {
    const el = thumbsRef.current;
    if (!el) return;
    const thumb = el.children[selectedIndex] as HTMLElement | undefined;
    if (thumb) thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [selectedIndex]);

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);
  const prev = useCallback(
    () => setLightboxIdx((i) => (i - 1 + safeImages.length) % safeImages.length),
    [safeImages.length]
  );
  const next = useCallback(
    () => setLightboxIdx((i) => (i + 1) % safeImages.length),
    [safeImages.length]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, closeLightbox, prev, next]);

  if (safeImages.length === 0) {
    return (
      <div className="flex h-[380px] w-full items-center justify-center rounded-2xl border border-line bg-surface">
        <p className="text-sm text-ink-muted">No photos uploaded yet.</p>
      </div>
    );
  }

  return (
    <>
      <style>{SCROLLBAR_STYLE}</style>
      <div className="space-y-3">
        <div
          onClick={() => {
            setLightboxIdx(selectedIndex);
            setLightboxOpen(true);
          }}
          className="group relative h-[360px] w-full cursor-pointer overflow-hidden rounded-2xl border border-line bg-surface md:h-[460px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeImages[selectedIndex]}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
          <div className="absolute bottom-3 right-3 rounded-md bg-ink/70 px-2.5 py-1 text-xs text-paper backdrop-blur-xs">
            {selectedIndex + 1} / {safeImages.length}
          </div>
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md bg-ink/70 px-2.5 py-1 text-xs font-medium text-paper opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
            <Maximize2 size={12} /> View all {safeImages.length}
          </div>
        </div>

        {safeImages.length > 1 && (
          <div className="relative">
            <AnimatePresence>
              {canScrollLeft && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => thumbsRef.current?.scrollBy({ left: -260, behavior: "smooth" })}
                  className="absolute bottom-1 left-0 top-0 z-20 flex w-10 items-center justify-start pl-1 text-gold-ink"
                >
                  <ChevronLeft size={16} />
                </motion.button>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {canScrollRight && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => thumbsRef.current?.scrollBy({ left: 260, behavior: "smooth" })}
                  className="absolute bottom-1 right-0 top-0 z-20 flex w-10 items-center justify-end pr-1 text-gold-ink"
                >
                  <ChevronRight size={16} />
                </motion.button>
              )}
            </AnimatePresence>

            <div
              ref={thumbsRef}
              className="wazi-thumbs flex gap-2 overflow-x-auto pb-1"
              style={{ scrollbarWidth: "none" }}
            >
              {safeImages.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:w-28 ${
                    idx === selectedIndex
                      ? "border-gold-ink ring-2 ring-gold/25"
                      : "border-line opacity-65 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${title} thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/95 p-4"
            onClick={closeLightbox}
          >
            <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeImages[lightboxIdx]}
                alt={`${title} — photo ${lightboxIdx + 1}`}
                className="mx-auto max-h-[80vh] rounded-xl object-contain"
              />
              <p className="mt-3 text-center text-xs text-paper/70">
                {lightboxIdx + 1} / {safeImages.length}
              </p>
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-paper/15 bg-paper/10 text-paper hover:bg-paper/20"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-paper/15 bg-paper/10 text-paper hover:bg-paper/20"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={closeLightbox}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-paper/15 bg-paper/10 text-paper hover:bg-paper/20"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
