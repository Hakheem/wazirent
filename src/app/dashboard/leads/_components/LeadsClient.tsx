"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  MailOpen,
  Trash2,
  Search,
  MapPin,
  Phone,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  AlertCircle,
  X,
  Check,
  Copy,
  Calendar,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { markLeadRead, deleteLead } from "@/actions/leads";
import type { LeadWithListing } from "@/actions/leads";
import { LISTING_TYPE_LABELS } from "@/lib/listings";
import { cn } from "@/lib/utils";

type TabFilter = "all" | "unread" | "read";

// Must match the page size used by the server query.
const PAGE_SIZE = 15;

interface Props {
  leads: LeadWithListing[];
  total: number;
  pages: number;
  page: number;
  isAdmin: boolean;
  currentQ: string;
  currentUnread: boolean;
}

function timeAgo(date: Date | string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

// e.g. [1, "gap", 4, 5, 6, "gap", 12]
function pageList(current: number, last: number): (number | "gap")[] {
  const shown = [...new Set([1, current - 1, current, current + 1, last])]
    .filter((n) => n >= 1 && n <= last)
    .sort((a, b) => a - b);

  return shown.flatMap((n, i): (number | "gap")[] => {
    const skipped = n - (shown[i - 1] ?? 0);
    if (skipped === 2) return [n - 1, n];
    if (skipped > 2) return ["gap", n];
    return [n];
  });
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPrice(p: number) {
  return `KES ${Number(p).toLocaleString("en-KE")}`;
}

export default function LeadsClient({
  leads,
  total,
  pages,
  page,
  isAdmin,
  currentQ,
  currentUnread,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();

  const [items, setItems] = useState<LeadWithListing[]>(leads);
  const [tab, setTab] = useState<TabFilter>(currentUnread ? "unread" : "all");
  const [search, setSearch] = useState(currentQ);
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(leads);
  }, [leads]);

  useEffect(() => {
    // Keep "read" selected: it has no URL param of its own.
    setTab((prev) => (currentUnread ? "unread" : prev === "read" ? "read" : "all"));
  }, [currentUnread]);

  const visibleLeads = items.filter((l) => {
    if (tab === "unread") return !l.readAt;
    if (tab === "read") return Boolean(l.readAt);
    return true;
  });

  function push(updates: Record<string, string | null>) {
    const p = new URLSearchParams(sp.toString());
    Object.entries(updates).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    p.delete("page");
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  }

  function pageHref(target: number) {
    const p = new URLSearchParams(sp.toString());
    p.set("page", String(target));
    return `${pathname}?${p.toString()}`;
  }

  function handleTabChange(nextTab: TabFilter) {
    setTab(nextTab);
    setOpenId(null);
    push({ unread: nextTab === "unread" ? "true" : null });
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    push({ q: search.trim() || null });
  }

  function handleCopy(text: string, key: string) {
    void navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  }

  function handleMarkRead(leadId: string) {
    setError("");
    const now = new Date();

    startTransition(async () => {
      const res = await markLeadRead(leadId);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setItems((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, readAt: l.readAt ?? now } : l)),
      );
      router.refresh();
    });
  }

  async function confirmDeleteLead() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    const res = await deleteLead(deleteTarget);
    if (!res.ok) {
      setError(res.error);
    } else {
      setItems((prev) => prev.filter((l) => l.id !== deleteTarget));
      if (openId === deleteTarget) setOpenId(null);
      setDeleteTarget(null);
      if (items.length === 1 && page > 1) router.push(pageHref(page - 1));
      else router.refresh();
    }
    setDeleting(false);
  }

  const unreadCount = items.filter((l) => !l.readAt).length;
  const firstShown = (page - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(firstShown + items.length - 1, total);

  return (
    <div className="w-full pb-16">
      {/* Header + Top-Right Tabs */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-[28px] font-normal leading-tight text-ink">
            {isAdmin ? "All Leads" : "Enquiries"}
          </h1>
          <p className="mt-0.5 font-sans text-xs text-ink-muted">
            {total.toLocaleString()} total
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center rounded-md border border-gold-line bg-gold-soft px-2 py-0.5 text-[11px] font-medium text-gold-ink">
                {unreadCount} unread{pages > 1 && " on page"}
              </span>
            )}
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isAdmin && (
            <form onSubmit={handleSearch} className="relative min-w-[200px] flex-1 sm:w-64">
              <Search
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or listing…"
                className="h-9 w-full rounded-lg border border-line bg-surface pl-8.5 pr-3 font-sans text-xs text-ink placeholder:text-ink-muted focus:border-gold-ink focus:outline-none"
              />
            </form>
          )}

          <div
            role="tablist"
            aria-label="Filter leads by read status"
            className="inline-flex h-9 items-center rounded-lg border border-line bg-surface p-0.5"
          >
            {(
              [
                { id: "all", label: "All" },
                { id: "unread", label: "Unread" },
                { id: "read", label: "Read" },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabChange(t.id)}
                  className={cn(
                    "h-full cursor-pointer rounded-md px-3 font-sans text-xs font-medium transition-colors",
                    active ? "bg-gold-soft text-gold-ink" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-600/25 bg-red-600/10 px-3.5 py-2.5 text-xs text-red-700">
          <AlertCircle size={14} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="cursor-pointer opacity-70 hover:opacity-100"
            aria-label="Dismiss error"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Accordion Table */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        {visibleLeads.length === 0 ? (
          <div className="py-14 text-center">
            <Mail size={24} className="mx-auto mb-2 text-ink-muted/50" />
            <p className="font-serif text-base text-ink">
              {total === 0 && !currentQ && tab === "all" ? "No enquiries yet" : "Nothing to show"}
            </p>
            <p className="mt-1 font-sans text-xs text-ink-muted">
              {tab === "unread"
                ? "No unread leads."
                : tab === "read"
                  ? "No read leads."
                  : currentQ
                    ? "No leads match your search."
                    : "Leads appear when renters enquire."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {visibleLeads.map((lead) => {
              const isOpen = openId === lead.id;
              const isUnread = !lead.readAt;
              const displayName = lead.user.name ?? lead.user.email;

              return (
                <div key={lead.id} className={cn(isOpen && "bg-paper/60")}>
                  {/* Compact Inline Trigger Row */}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : lead.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-paper"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          isUnread ? "bg-gold" : "bg-transparent",
                        )}
                      >
                        {isUnread && <span className="sr-only">Unread</span>}
                      </span>

                      <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold-line bg-gold-soft">
                        {lead.user.image ? (
                          <Image
                            src={lead.user.image}
                            alt=""
                            width={28}
                            height={28}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-serif text-xs font-semibold text-gold-ink">
                            {displayName[0]?.toUpperCase()}
                          </span>
                        )}
                      </span>


                      <span className="flex min-w-0 flex-col flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span
                          className={cn(
                            "truncate font-sans text-[13px]",
                            isUnread ? "font-semibold text-ink" : "font-medium text-ink-muted",
                          )}
                        >
                          {displayName}
                        </span>
                        <span className="truncate font-sans text-xs text-ink-muted">
                          {lead.listing.title}
                        </span>
                      </span>
                    </span>

                    <span className="flex md:flex-col shrink-0 items-center gap-2.5">
                      <span className="font-sans text-[11px] text-ink-muted">
                        {timeAgo(lead.createdAt)}
                      </span>
                      <ChevronDown
                        size={15}
                        className={cn(
                          "text-ink-muted transition-transform duration-150",
                          isOpen && "rotate-180 text-ink",
                        )}
                      />
                    </span>
                  </button>

                  {/* Accordion Body */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 gap-3 border-t border-line bg-paper/80 p-3.5 lg:grid-cols-3">
                          {/* Contact & Property */}
                          <div className="min-w-0 space-y-2 rounded-lg border border-line bg-surface p-3.5 lg:col-span-1">
                            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                              Contact &amp; Property
                            </p>

                            <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-paper px-2.5 py-1.5 text-xs">
                              <span className="truncate font-mono text-[11px] text-ink">
                                {lead.user.email}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(lead.user.email, `${lead.id}-email`)}
                                className="shrink-0 cursor-pointer text-ink-muted hover:text-ink"
                                title="Copy email"
                              >
                                {copiedKey === `${lead.id}-email` ? (
                                  <Check size={12} className="text-emerald-700" />
                                ) : (
                                  <Copy size={12} />
                                )}
                              </button>
                            </div>

                            {lead.user.phone && (
                              <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-paper px-2.5 py-1.5 text-xs">
                                <a
                                  href={`tel:${lead.user.phone}`}
                                  className="flex items-center gap-1.5 font-medium text-ink no-underline hover:text-gold-ink"
                                >
                                  <Phone size={11} className="text-gold-ink" />
                                  {lead.user.phone}
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(lead.user.phone!, `${lead.id}-phone`)}
                                  className="shrink-0 cursor-pointer text-ink-muted hover:text-ink"
                                  title="Copy phone"
                                >
                                  {copiedKey === `${lead.id}-phone` ? (
                                    <Check size={12} className="text-emerald-700" />
                                  ) : (
                                    <Copy size={12} />
                                  )}
                                </button>
                              </div>
                            )}

                            <div className="space-y-1.5 border-t border-line pt-2.5 text-xs text-ink-muted">
                              <p className="font-medium text-ink">{lead.listing.title}</p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink">
                                  {LISTING_TYPE_LABELS[lead.listing.type] ?? lead.listing.type}
                                </span>
                                <span className="font-serif text-xs font-medium text-gold-ink">
                                  {formatPrice(lead.listing.price)}
                                </span>
                              </div>
                              <p className="flex items-center gap-1.5 text-[11px]">
                                <MapPin size={11} className="shrink-0" />
                                {lead.listing.city}, {lead.listing.county}
                              </p>
                              <p className="flex items-center gap-1.5 text-[11px]">
                                <Calendar size={11} className="shrink-0" />
                                {formatDate(lead.createdAt)}
                              </p>
                              {isAdmin && lead.listing.agent.name && (
                                <p className="text-[11px]">Agent: {lead.listing.agent.name}</p>
                              )}
                            </div>
                          </div>

                          {/* Message & Actions */}
                          <div className="flex min-w-0 flex-col justify-between rounded-lg border border-line bg-surface p-3.5 lg:col-span-2">
                            <div>
                              <p className="mb-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                Message
                              </p>
                              <div className="min-h-[84px] break-words rounded-md border border-line bg-paper p-3">
                                {lead.message ? (
                                  <p className="whitespace-pre-line font-sans text-xs leading-relaxed text-ink">
                                    {lead.message}
                                  </p>
                                ) : (
                                  <p className="font-sans text-xs italic text-ink-muted">
                                    No message attached.
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={`mailto:${lead.user.email}?subject=Re: ${encodeURIComponent(
                                    lead.listing.title,
                                  )}`}
                                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-gold px-3 font-sans text-xs font-semibold text-ink no-underline transition-colors hover:bg-gold-light"
                                >
                                  <Mail size={12} /> Reply by email
                                </a>

                                {lead.user.phone && (
                                  <a
                                    href={`https://wa.me/${lead.user.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                                      `Hello ${lead.user.name ?? ""}, regarding your enquiry on ${lead.listing.title}`,
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-paper px-3 font-sans text-xs font-medium text-ink no-underline transition-colors hover:border-gold-ink"
                                  >
                                    WhatsApp
                                  </a>
                                )}

                                <Link
                                  href={`/properties/${lead.listing.slug}`}
                                  target="_blank"
                                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-paper px-3 font-sans text-xs font-medium text-ink no-underline transition-colors hover:border-gold-ink"
                                >
                                  <ExternalLink size={12} /> View listing
                                </Link>
                              </div>

                              <div className="ml-auto flex items-center gap-1.5">
                                {isUnread ? (
                                  <button
                                    type="button"
                                    disabled={pending}
                                    onClick={() => handleMarkRead(lead.id)}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-gold-line bg-gold-soft px-2.5 font-sans text-xs font-medium text-gold-ink transition-colors hover:bg-gold hover:text-ink disabled:opacity-50"
                                  >
                                    <MailOpen size={12} /> Mark as read
                                  </button>
                                ) : (
                                  <span className="inline-flex h-8 items-center gap-1 px-2 font-sans text-xs text-emerald-700">
                                    <Check size={12} /> Read
                                  </span>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(lead.id)}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-red-600/20 bg-red-600/5 px-2.5 font-sans text-xs font-medium text-red-700 transition-colors hover:bg-red-600/15"
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        {total > 0 && (
          <div className="flex flex-col items-center justify-between gap-2.5 border-t border-line bg-paper px-4 py-2.5 sm:flex-row">
            <p className="font-sans text-xs text-ink-muted">
              {tab === "read"
                ? `${visibleLeads.length} read on this page`
                : items.length > 0
                  ? `Showing ${firstShown}–${lastShown} of ${total.toLocaleString()}`
                  : "No results"}
            </p>

            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-1">
                <Link
                  href={pageHref(Math.max(1, page - 1))}
                  aria-label="Previous page"
                  aria-disabled={page <= 1}
                  tabIndex={page <= 1 ? -1 : undefined}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-md text-ink-muted hover:text-ink",
                    page <= 1 && "pointer-events-none opacity-40",
                  )}
                >
                  <ChevronLeft size={13} />
                </Link>

                {pageList(page, pages).map((n, i) =>
                  n === "gap" ? (
                    <span key={`gap-${i}`} className="px-1 font-sans text-xs text-ink-muted">
                      …
                    </span>
                  ) : (
                    <Link
                      key={n}
                      href={pageHref(n)}
                      aria-current={n === page ? "page" : undefined}
                      className={cn(
                        "flex h-7 min-w-7 items-center justify-center rounded-md px-2 font-sans text-xs font-medium no-underline",
                        n === page ? "bg-gold-soft text-gold-ink" : "text-ink-muted hover:text-ink",
                      )}
                    >
                      {n}
                    </Link>
                  ),
                )}

                <Link
                  href={pageHref(Math.min(pages, page + 1))}
                  aria-label="Next page"
                  aria-disabled={page >= pages}
                  tabIndex={page >= pages ? -1 : undefined}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-md text-ink-muted hover:text-ink",
                    page >= pages && "pointer-events-none opacity-40",
                  )}
                >
                  <ChevronRight size={13} />
                </Link>
              </nav>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="rounded-lg border-line bg-paper text-ink">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl font-normal text-ink">
              Delete enquiry?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-ink-muted">
              This lead will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-md border-line bg-surface text-xs text-ink hover:bg-paper"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteLead}
              disabled={deleting}
              className="rounded-md border border-red-600/25 bg-red-600/10 text-xs text-red-700 hover:bg-red-600/20"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

