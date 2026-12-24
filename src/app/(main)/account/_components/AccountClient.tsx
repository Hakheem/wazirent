"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Edit3,
  Check,
  X,
  AlertCircle,
  LogOut,
  Heart,
  ChevronRight,
  Building2,
  MapPin,
  Copy,
} from "lucide-react";
import { updateProfile } from "@/actions/account";
import { authClient } from "@/lib/auth-client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type UserData = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  phone: string | null;
  createdAt: Date;
  role: string;
  agentType: string | null;
  agencyName: string | null;
  county: string | null;
  town: string | null;
};

export default function AccountClient({ user }: { user: UserData }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const isAgent = user.role === "AGENT";
  const isAdmin = user.role === "ADMIN";

  const initials = (user.name ?? user.email)
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  function cancelEdit() {
    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setEditing(false);
    setError("");
  }

  function saveEdit() {
    setError("");
    setSuccess("");
    startTransition(async () => {
      const res = await updateProfile({ name, phone: phone || null });
      if (res.ok) {
        setSuccess("Profile updated.");
        setEditing(false);
        router.refresh();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(res.error);
      }
    });
  }

  async function copyUserId() {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <section className="border-b border-line bg-surface/60 pt-24 pb-8 lg:pt-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-2 flex items-center gap-2">
            <User size={15} className="text-gold-ink" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted">
              Settings
            </span>
          </div>
          <h1 className="font-serif text-4xl font-light text-ink md:text-[42px]">
            Account
          </h1>
          <p className="mt-1.5 font-sans text-sm text-ink-muted">
            Manage your profile, agent details, and session preferences
          </p>
        </div>
      </section>

      <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10 sm:px-6">
        {/* Feedback */}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-600/20 bg-red-600/10 p-3 text-xs font-medium text-red-700">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
              className="ml-auto cursor-pointer text-red-700/70 hover:text-red-700"
            >
              <X size={14} />
            </button>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-600/20 bg-emerald-600/10 p-3 text-xs font-medium text-emerald-700">
            <Check size={15} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Profile card */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="mb-6 flex items-start justify-between">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Profile
            </p>
            {!editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs font-medium text-gold-ink transition-colors hover:underline"
              >
                <Edit3 size={13} /> Edit
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="inline-flex cursor-pointer items-center gap-1 font-sans text-xs text-ink-muted transition-colors hover:text-ink"
                >
                  <X size={13} /> Cancel
                </button>
                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={pending}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-gold px-3 py-1.5 font-sans text-xs font-semibold text-ink transition-colors hover:bg-gold-light disabled:opacity-50"
                >
                  <Check size={13} /> {pending ? "Saving…" : "Save"}
                </button>
              </div>
            )}
          </div>

          {/* Avatar + name */}
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-gold-soft">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? ""}
                  width={64}
                  height={64}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-serif text-xl font-semibold text-gold-ink">
                  {initials}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              {editing ? (
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-10 w-full max-w-xs rounded-lg border border-line bg-paper px-3 font-sans text-sm text-ink placeholder:text-ink-muted focus:border-gold-ink focus:outline-none"
                />
              ) : (
                <p className="font-serif text-2xl font-normal text-ink">
                  {user.name ?? "No name set"}
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-0.5 font-sans text-xs font-medium text-ink">
                  {isAdmin ? (
                    <Shield size={12} className="text-gold-ink" />
                  ) : isAgent ? (
                    <Building2 size={12} className="text-gold-ink" />
                  ) : (
                    <User size={12} className="text-ink-muted" />
                  )}
                  {isAdmin ? "Admin" : isAgent ? (user.agencyName ?? "Agent") : "Member"}
                </span>
                {isAgent && user.agentType && (
                  <span className="font-sans text-xs text-ink-muted">
                    {user.agentType.replaceAll("_", " ")}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Fields */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3">
              <Mail size={15} className="shrink-0 text-gold-ink" />
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                  Email
                </p>
                <p className="truncate font-sans text-sm text-ink">{user.email}</p>
              </div>
              <span className="rounded-full bg-emerald-600/10 px-2.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-700">
                Verified
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3">
              <Phone size={15} className="shrink-0 text-gold-ink" />
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                  Phone
                </p>
                {editing ? (
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254 7XX XXX XXX"
                    className="mt-0.5 w-full bg-transparent font-sans text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                  />
                ) : (
                  <p className="font-sans text-sm text-ink">
                    {user.phone ?? <span className="text-ink-muted">Not set</span>}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3">
              <MapPin size={15} className="shrink-0 text-gold-ink" />
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                  Location
                </p>
                <p className="font-sans text-sm text-ink">
                  {[user.town, user.county].filter(Boolean).join(", ") || (
                    <span className="text-ink-muted">Not set</span>
                  )}
                </p>
              </div>
            </div>

            <div className="">
              <div className="flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3">
                <Calendar size={15} className="shrink-0 text-gold-ink" />
                <div>
                  <p className="font-sans text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                    Member since
                  </p>
                  <p className="font-sans text-sm text-ink">
                    {new Date(user.createdAt).toLocaleDateString("en-KE", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
          <p className="px-5 pt-5 pb-3 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Quick links
          </p>

          <Link
            href="/saved"
            className="group flex items-center gap-3 border-t border-line px-5 py-4 transition-colors hover:bg-paper"
          >
            <Heart
              size={16}
              className="text-ink-muted transition-colors group-hover:text-gold-ink"
            />
            <span className="flex-1 font-sans text-sm text-ink">Saved properties</span>
            <ChevronRight size={15} className="text-ink-muted" />
          </Link>

          {isAgent && (
            <Link
              href="/dashboard"
              className="group flex items-center gap-3 border-t border-line px-5 py-4 transition-colors hover:bg-paper"
            >
              <Building2
                size={16}
                className="text-ink-muted transition-colors group-hover:text-gold-ink"
              />
              <span className="flex-1 font-sans text-sm text-ink">Agent dashboard</span>
              <ChevronRight size={15} className="text-ink-muted" />
            </Link>
          )}
        </div>

        {/* Session with shadcn AlertDialog */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Session
              </p>
              <p className="mt-1 font-sans text-sm text-ink-muted">
                Sign out of your active WaziRent session on this device.
              </p>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  disabled={signingOut}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-red-600/25 bg-paper px-4 font-sans text-sm font-medium text-red-700 transition-colors hover:bg-red-600/10 disabled:opacity-50"
                >
                  <LogOut size={15} />
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-line bg-paper text-ink">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-serif text-2xl font-normal text-ink">
                    Sign out of WaziRent?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-sm text-ink-muted">
                    You will need to sign back in to view your saved properties, enquiries, or agent dashboard.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-line bg-surface text-ink hover:bg-paper">
                    Stay signed in
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={signOut}
                    disabled={signingOut}
                    className="bg-red-600 text-white hover:bg-red-700"
                  >
                    {signingOut ? "Signing out…" : "Sign out"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
}
