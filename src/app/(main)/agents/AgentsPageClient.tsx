"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Building2 } from "lucide-react";
import Container from "@/components/layout/Container";
import { PublicAgent } from "@/actions/agents";
import Image from "next/image";

interface AgentsPageClientProps {
  agents: PublicAgent[];
}

function getSafeImageSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
}

function AgentCard({ agent, index }: { agent: PublicAgent; index: number }) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeImage = getSafeImageSrc(agent.image);

  const initials =
    agent.name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AG";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gold-line/80 bg-surface shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:shadow-lift"
    >
      <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-gold-soft/50">
        {safeImage && !imgFailed ? (
          <Image
            src={safeImage}
            alt={agent.name}
            fill
            sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gold-soft text-2xl font-semibold text-gold-ink sm:text-3xl">
            {initials}
          </div>
        )}

        <div className="absolute bottom-2.5 left-2.5 rounded-full border border-gold-line/80 bg-surface/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-gold-ink backdrop-blur-sm">
          <span className="inline-flex items-center gap-1">
            <Building2 size={11} />
            {agent.activeListingsCount}{" "}
            {agent.activeListingsCount === 1 ? "listing" : "listings"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-3.5 sm:p-5">
        <div className="space-y-1.5">
          <h2 className="line-clamp-1 font-serif text-base font-medium text-ink transition-colors group-hover:text-gold-ink sm:text-xl">
            {agent.name}
          </h2>

          {agent.cities.length > 0 && (
            <p className="flex items-center gap-1.5 font-sans text-xs text-ink-muted">
              <MapPin size={13} className="shrink-0 text-gold-ink" />
              <span className="truncate">{agent.cities.join(" · ")}</span>
            </p>
          )}
        </div>

        <div className="space-y-2 border-t border-line pt-3">
          {agent.phone && (
            <a
              href={`tel:${agent.phone}`}
              className="flex items-center gap-2 font-sans text-xs text-ink-soft no-underline transition-colors hover:text-gold-ink"
            >
              <Phone size={12} className="shrink-0 text-gold-ink" />
              <span className="truncate">{agent.phone}</span>
            </a>
          )}
          <a
            href={`mailto:${agent.email}`}
            className="flex items-center gap-2 font-sans text-xs text-ink-soft no-underline transition-colors hover:text-gold-ink"
          >
            <Mail size={12} className="shrink-0 text-gold-ink" />
            <span className="truncate">{agent.email}</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export default function AgentsPageClient({ agents }: AgentsPageClientProps) {
  return (
    <main className="min-h-screen bg-paper pb-24 pt-28 text-ink">
      <Container className="mx-auto">
        <header className="mb-14">
          <motion.span
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-4 inline-flex items-center gap-3 font-sans text-xs font-semibold uppercase tracking-[0.26em] text-gold-ink"
          >
            <span className="h-px w-8 bg-gold" />
            Our Team
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl"
          >
            Meet our <span className="italic text-gold-ink">agents</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-ink-muted sm:text-lg"
          >
            Expert guidance from local market specialists dedicated to finding
            your perfect property.
          </motion.p>
        </header>

        {agents.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-12 text-center text-ink-muted">
            No active agents available right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {agents.map((agent, idx) => (
              <AgentCard key={agent.id} agent={agent} index={idx} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}

