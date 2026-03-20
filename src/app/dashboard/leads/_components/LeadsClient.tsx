"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail, MailOpen, Trash2, Search, Filter,
  MapPin, Phone, ChevronLeft, ChevronRight,
  ExternalLink, User, AlertCircle, X,
} from "lucide-react";
import { markLeadRead, deleteLead } from "@/actions/leads";
import type { LeadWithListing } from "@/actions/leads"; 
import { LISTING_TYPE_LABELS } from "@/lib/listings";

interface Props {
  leads:          LeadWithListing[];
  total:          number;
  pages:          number;
  page:           number;
  isAdmin:        boolean;
  currentQ:       string;
  currentUnread:  boolean;
}

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60)    return "just now";
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function formatPrice(p: number) { return `KES ${Number(p).toLocaleString("en-KE")}`; }

export default function LeadsClient({
  leads, total, pages, page, isAdmin, currentQ, currentUnread,
}: Props) {
  const router     = useRouter();
  const pathname   = usePathname();
  const sp         = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch]        = useState(currentQ);
  const [selected, setSelected]    = useState<LeadWithListing | null>(null);
  const [deleting, setDeleting]    = useState<string | null>(null);
  const [error, setError]          = useState("");

  function push(updates: Record<string, string | null>) {
    const p = new URLSearchParams(sp.toString());
    Object.entries(updates).forEach(([k, v]) => v ? p.set(k, v) : p.delete(k));
    p.delete("page");
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    push({ q: search || null });
  }

  async function handleMarkRead(leadId: string, e: React.MouseEvent) {
    e.stopPropagation();
    startTransition(async () => {
      const res = await markLeadRead(leadId);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  async function handleDelete(leadId: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Delete this lead? This cannot be undone.")) return;
    setDeleting(leadId);
    const res = await deleteLead(leadId);
    if (!res.ok) { setError(res.error); setDeleting(null); }
    else { if (selected?.id === leadId) setSelected(null); router.refresh(); setDeleting(null); }
  }

  const unread = leads.filter(l => !l.readAt).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">

      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-serif text-[28px] font-light text-[#F0EDE6]">
            {isAdmin ? "All Leads" : "Enquiries"}
          </h1>
          <p className="font-sans text-[13px] text-[#5A5750] mt-1">
            {total.toLocaleString()} total
            {unread > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-[#C9A84C]/15
                               text-[#C9A84C] text-[11px] font-medium">
                {unread} unread
              </span>
            )}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/20
                        flex items-center gap-2 text-red-400 text-[12px]">
          <AlertCircle size={14} /> {error}
          <button onClick={() => setError("")} className="ml-auto cursor-pointer"><X size={12} /></button>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        {isAdmin && (
          <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3A3A3A] pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email or property…"
              className="w-full h-10 pl-10 pr-4 bg-[#141414] border border-white/[0.07] rounded-[6px]
                         font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A]
                         focus:outline-none focus:border-[rgba(201,168,76,0.3)]"
            />
          </form>
        )}
        <button
          onClick={() => push({ unread: currentUnread ? null : "true" })}
          className={`flex items-center gap-2 h-10 px-4 rounded-[6px] font-sans text-[12px] border
                      transition-all cursor-pointer ${
                        currentUnread
                          ? "border-[rgba(201,168,76,0.4)] bg-[rgba(201,168,76,0.08)] text-[#C9A84C]"
                          : "border-white/[0.07] bg-[#141414] text-[#8A8680] hover:text-[#F0EDE6]"
                      }`}>
          <Filter size={13} />
          Unread only
        </button>
      </div>

      {/* Main layout: list + detail panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Lead list */}
        <div className="lg:col-span-2 flex flex-col gap-2">
          {leads.length === 0 ? (
            <div className="py-16 text-center">
              <Mail size={32} className="text-[#2A2A2A] mx-auto mb-3" />
              <p className="font-serif text-[20px] font-light text-[#3A3A3A]">No enquiries yet</p>
              <p className="font-sans text-[12px] text-[#2A2A2A] mt-1">
                {currentUnread ? "No unread leads." : "Leads will appear here when users enquire."}
              </p>
            </div>
          ) : (
            leads.map((lead) => (
              <motion.button
                key={lead.id}
                layout
                onClick={() => setSelected(lead)}
                className={`w-full text-left p-4 rounded-[8px] border transition-all cursor-pointer
                            ${selected?.id === lead.id
                              ? "border-[rgba(201,168,76,0.4)] bg-[rgba(201,168,76,0.05)]"
                              : lead.readAt
                                ? "border-white/[0.06] bg-[#141414] hover:border-white/[0.12]"
                                : "border-white/[0.1] bg-[#161616] hover:border-[rgba(201,168,76,0.2)]"
                            }`}
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-[rgba(201,168,76,0.08)]
                                  border border-[#C9A84C]/20 flex items-center justify-center shrink-0">
                    {lead.user.image ? (
                      <Image src={lead.user.image} alt={lead.user.name ?? ""} width={36} height={36}
                        className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-serif text-[13px] text-[#C9A84C]">
                        {(lead.user.name ?? lead.user.email)[0].toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-sans text-[13px] truncate ${lead.readAt ? "text-[#8A8680]" : "text-[#F0EDE6] font-medium"}`}>
                        {lead.user.name ?? lead.user.email}
                      </p>
                      {!lead.readAt && (
                        <span className="w-2 h-2 rounded-full bg-[#C9A84C] shrink-0" />
                      )}
                    </div>
                    <p className="font-sans text-[11px] text-[#5A5750] truncate mt-0.5">
                      {lead.listing.title}
                    </p>
                    <p className="font-sans text-[10px] text-[#3A3A3A] mt-1">
                      {timeAgo(lead.createdAt)}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/[0.05]">
              <Link href={`${pathname}?${new URLSearchParams({ ...Object.fromEntries(sp), page: String(Math.max(1, page - 1)) })}`}
                className={`flex items-center gap-1 font-sans text-[12px] no-underline transition-colors
                            ${page <= 1 ? "text-[#2A2A2A] pointer-events-none" : "text-[#8A8680] hover:text-[#F0EDE6]"}`}>
                <ChevronLeft size={14} /> Prev
              </Link>
              <span className="font-sans text-[12px] text-[#3A3A3A]">{page} / {pages}</span>
              <Link href={`${pathname}?${new URLSearchParams({ ...Object.fromEntries(sp), page: String(Math.min(pages, page + 1)) })}`}
                className={`flex items-center gap-1 font-sans text-[12px] no-underline transition-colors
                            ${page >= pages ? "text-[#2A2A2A] pointer-events-none" : "text-[#8A8680] hover:text-[#F0EDE6]"}`}>
                Next <ChevronRight size={14} />
              </Link>
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3 lg:sticky lg:top-8 h-fit">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{    opacity: 0, y: 8 }}
                transition={{ duration: 0.18 }}
                className="bg-[#141414] border border-white/[0.07] rounded-[10px] overflow-hidden">

                {/* Listing preview */}
                <div className="flex gap-4 p-5 border-b border-white/[0.06]">
                  <div className="w-20 h-16 rounded-[6px] overflow-hidden bg-[#1A1A1A] shrink-0">
                    {selected.listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={selected.listing.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User size={16} className="text-[#3A3A3A]" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-sans text-[10px] font-bold uppercase tracking-wider
                                     text-[#0F0F0F] bg-[#C9A84C] px-2 py-0.5 rounded-[3px]">
                      {LISTING_TYPE_LABELS[selected.listing.type] ?? selected.listing.type}
                    </span>
                    <p className="font-serif text-[16px] font-light text-[#F0EDE6] mt-1.5 leading-snug line-clamp-1">
                      {selected.listing.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <MapPin size={11} className="text-[#5A5750] shrink-0" />
                      <span className="font-sans text-[11px] text-[#5A5750]">
                        {selected.listing.city}, {selected.listing.county}
                      </span>
                    </div>
                    <p className="font-serif text-[15px] text-[#C9A84C] mt-1">
                      {formatPrice(selected.listing.price)}
                    </p>
                  </div>
                  <Link href={`/properties/${selected.listing.slug}`} target="_blank"
                    className="shrink-0 w-8 h-8 rounded-[5px] bg-white/[0.04] border border-white/[0.08]
                               flex items-center justify-center hover:bg-white/[0.08] transition-colors">
                    <ExternalLink size={13} className="text-[#5A5750]" />
                  </Link>
                </div>

                {/* Enquirer details */}
                <div className="p-5 flex flex-col gap-5">
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#3A3A3A] mb-3">Enquirer</p>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-[rgba(201,168,76,0.08)]
                                      border border-[#C9A84C]/20 flex items-center justify-center">
                        {selected.user.image ? (
                          <Image src={selected.user.image} alt="" width={44} height={44}
                            className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-serif text-[15px] text-[#C9A84C]">
                            {(selected.user.name ?? selected.user.email)[0].toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-sans text-[14px] font-medium text-[#F0EDE6]">
                          {selected.user.name ?? "—"}
                        </p>
                        <p className="font-sans text-[12px] text-[#5A5750]">{selected.user.email}</p>
                      </div>
                    </div>
                    {selected.user.phone && (
                      <div className="flex items-center gap-2 mb-2">
                        <Phone size={12} className="text-[#5A5750]" />
                        <a href={`tel:${selected.user.phone}`}
                          className="font-sans text-[13px] text-[#8A8680] hover:text-[#C9A84C] transition-colors no-underline">
                          {selected.user.phone}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Message */}
                  {selected.message && (
                    <div className="p-4 rounded-[6px] bg-[#1A1A1A] border border-white/[0.05]">
                      <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#3A3A3A] mb-2">Message</p>
                      <p className="font-sans text-[13px] text-[#8A8680] leading-relaxed">
                        {selected.message}
                      </p>
                    </div>
                  )}

                  {/* Meta */}
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#3A3A3A]">
                      Received {new Date(selected.createdAt).toLocaleDateString("en-KE", {
                        day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </span>
                    <span className={selected.readAt ? "text-[#4CAF7C]" : "text-[#C9A84C]"}>
                      {selected.readAt ? "Read" : "Unread"}
                    </span>
                  </div>

                  {isAdmin && (
                    <p className="font-sans text-[11px] text-[#3A3A3A]">
                      Agent: {selected.listing.agent.name ?? "—"}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t border-white/[0.05]">
                    {!selected.readAt && (
                      <button
                        onClick={(e) => handleMarkRead(selected.id, e)}
                        disabled={pending}
                        className="flex-1 flex items-center justify-center gap-2 h-10 rounded-[6px]
                                   bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)]
                                   text-[#C9A84C] font-sans text-[12px] font-medium
                                   hover:bg-[rgba(201,168,76,0.12)] transition-colors cursor-pointer disabled:opacity-50">
                        <MailOpen size={14} /> Mark as read
                      </button>
                    )}
                    <a href={`mailto:${selected.user.email}?subject=Re: ${encodeURIComponent(selected.listing.title)}`}
                      className="flex-1 flex items-center justify-center gap-2 h-10 rounded-[6px]
                                 bg-[#C9A84C] text-[#0F0F0F] font-sans text-[12px] font-bold
                                 hover:bg-[#E2C47A] transition-colors no-underline">
                      <Mail size={14} /> Reply by email
                    </a>
                    <button
                      onClick={(e) => handleDelete(selected.id, e)}
                      disabled={deleting === selected.id}
                      className="w-10 h-10 rounded-[6px] border border-red-500/10 bg-red-500/5
                                 flex items-center justify-center text-red-500/50 hover:text-red-400
                                 hover:border-red-500/20 transition-colors cursor-pointer disabled:opacity-40">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="h-64 flex flex-col items-center justify-center gap-3
                           bg-[#141414] border border-white/[0.05] rounded-[10px]">
                <MailOpen size={28} className="text-[#2A2A2A]" />
                <p className="font-sans text-[13px] text-[#3A3A3A]">Select an enquiry to view details</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

