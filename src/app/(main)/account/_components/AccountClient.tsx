"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  User, Mail, Phone, Calendar, Shield,
  Edit3, Check, X, AlertCircle, LogOut,
  Heart, ChevronRight, Building2,
} from "lucide-react";
import { updateProfile } from "@/actions/account";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

type UserData = {
  id:         string;
  name:       string | null;
  email:      string;
  image:      string | null;
  phone:      string | null;
  createdAt:  Date;
  role:       string;
  agentType:  string | null;
  agencyName: string | null;
  county:     string | null;
  town:       string | null;
};

export default function AccountClient({ user }: { user: UserData }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState(user.name ?? "");
  const [phone,   setPhone]   = useState(user.phone ?? "");
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");

  const isAgent = user.role === "AGENT";
  const isAdmin = user.role === "ADMIN";

  const initials = (user.name ?? user.email)
    .split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

  function cancelEdit() {
    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setEditing(false);
    setError("");
  }

  function saveEdit() {
    setError(""); setSuccess("");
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

  async function signOut() {
    await authClient.signOut();
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="bg-[#0C0C0C] border-b border-white/[0.06] pt-24 lg:pt-[6rem] pb-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-[40px] font-light text-[#F0EDE6]">Account</h1>
          <p className="font-sans text-[13px] text-[#5A5750] mt-1">
            Manage your profile and preferences
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-5">

        {/* Feedback */}
        {error && (
          <div className="p-3 rounded-[6px] bg-red-500/10 border border-red-500/20
                          flex items-center gap-2 text-red-400 text-[12px]">
            <AlertCircle size={14} /> {error}
            <button onClick={() => setError("")} className="ml-auto cursor-pointer"><X size={12} /></button>
          </div>
        )}
        {success && (
          <div className="p-3 rounded-[6px] bg-emerald-500/10 border border-emerald-500/20
                          flex items-center gap-2 text-emerald-400 text-[12px]">
            <Check size={14} /> {success}
          </div>
        )}

        {/* ── Profile card ──────────────────────────────────────────────────── */}
        <div className="bg-[#141414] border border-white/[0.07] rounded-[10px] p-6">
          <div className="flex items-start justify-between mb-6">
            <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#3A3A3A]">Profile</p>
            {!editing ? (
              <button onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 font-sans text-[11px] text-[#C9A84C]
                           hover:text-[#E2C47A] cursor-pointer bg-transparent border-none transition-colors">
                <Edit3 size={12} /> Edit
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={cancelEdit}
                  className="flex items-center gap-1 font-sans text-[11px] text-[#5A5750]
                             hover:text-[#8A8680] cursor-pointer bg-transparent border-none">
                  <X size={12} /> Cancel
                </button>
                <button onClick={saveEdit} disabled={pending}
                  className="flex items-center gap-1 font-sans text-[11px] text-[#C9A84C]
                             hover:text-[#E2C47A] cursor-pointer bg-transparent border-none disabled:opacity-50">
                  <Check size={12} /> {pending ? "Saving…" : "Save"}
                </button>
              </div>
            )}
          </div>

          {/* Avatar + name */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-[#C9A84C]/20
                            bg-[rgba(201,168,76,0.07)] flex items-center justify-center shrink-0">
              {user.image ? (
                <Image src={user.image} alt={user.name ?? ""} width={64} height={64}
                  className="w-full h-full object-cover" />
              ) : (
                <span className="font-serif text-[22px] font-light text-[#C9A84C]">{initials}</span>
              )}
            </div>
            <div>
              {editing ? (
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-9 px-3 bg-[#1A1A1A] border border-white/[0.1] rounded-[5px]
                             font-sans text-[14px] text-[#F0EDE6] focus:outline-none
                             focus:border-[rgba(201,168,76,0.3)] w-full"
                />
              ) : (
                <p className="font-serif text-[20px] font-light text-[#F0EDE6]">
                  {user.name ?? "No name set"}
                </p>
              )}
              <div className="flex items-center gap-1.5 mt-1">
                {isAdmin ? <Shield size={11} className="text-[#C9A84C]" /> :
                 isAgent ? <Building2 size={11} className="text-[#C9A84C]" /> :
                           <User size={11} className="text-[#5A5750]" />}
                <span className={`font-sans text-[11px] ${isAdmin || isAgent ? "text-[#C9A84C]" : "text-[#5A5750]"}`}>
                  {isAdmin ? "Admin" : isAgent ? (user.agencyName ?? "Agent") : "Member"}
                </span>
              </div>
            </div>
          </div>

          {/* Fields */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 p-3 rounded-[6px] bg-[#1A1A1A]">
              <Mail size={14} className="text-[#5A5750] shrink-0" />
              <div className="flex-1">
                <p className="font-sans text-[10px] text-[#3A3A3A] mb-0.5">Email</p>
                <p className="font-sans text-[13px] text-[#8A8680]">{user.email}</p>
              </div>
              <span className="font-sans text-[10px] text-[#3A3A3A]">Verified</span>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-[6px] bg-[#1A1A1A]">
              <Phone size={14} className="text-[#5A5750] shrink-0" />
              <div className="flex-1">
                <p className="font-sans text-[10px] text-[#3A3A3A] mb-0.5">Phone</p>
                {editing ? (
                  <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+254 7XX XXX XXX"
                    className="w-full bg-transparent font-sans text-[13px] text-[#F0EDE6]
                               focus:outline-none placeholder:text-[#3A3A3A]"
                  />
                ) : (
                  <p className="font-sans text-[13px] text-[#8A8680]">
                    {user.phone ?? <span className="text-[#3A3A3A]">Not set</span>}
                  </p>
                )}
              </div>
            </div>

            {(user.county || user.town) && (
              <div className="flex items-center gap-3 p-3 rounded-[6px] bg-[#1A1A1A]">
                <Building2 size={14} className="text-[#5A5750] shrink-0" />
                <div>
                  <p className="font-sans text-[10px] text-[#3A3A3A] mb-0.5">Location</p>
                  <p className="font-sans text-[13px] text-[#8A8680]">
                    {[user.town, user.county].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-3 rounded-[6px] bg-[#1A1A1A]">
              <Calendar size={14} className="text-[#5A5750] shrink-0" />
              <div>
                <p className="font-sans text-[10px] text-[#3A3A3A] mb-0.5">Member since</p>
                <p className="font-sans text-[13px] text-[#8A8680]">
                  {new Date(user.createdAt).toLocaleDateString("en-KE", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Quick links ────────────────────────────────────────────────────── */}
        <div className="bg-[#141414] border border-white/[0.07] rounded-[10px] overflow-hidden">
          <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#3A3A3A] px-5 pt-5 pb-3">
            Quick links
          </p>

          <Link href="/saved"
            className="flex items-center gap-3 px-5 py-3.5 border-t border-white/[0.04]
                       hover:bg-white/[0.02] transition-colors no-underline group">
            <Heart size={15} className="text-[#5A5750] group-hover:text-[#C9A84C] transition-colors" />
            <span className="flex-1 font-sans text-[13px] text-[#8A8680] group-hover:text-[#F0EDE6] transition-colors">
              Saved properties
            </span>
            <ChevronRight size={13} className="text-[#3A3A3A]" />
          </Link>

          {isAgent && (
            <Link href="/dashboard"
              className="flex items-center gap-3 px-5 py-3.5 border-t border-white/[0.04]
                         hover:bg-white/[0.02] transition-colors no-underline group">
              <Building2 size={15} className="text-[#5A5750] group-hover:text-[#C9A84C] transition-colors" />
              <span className="flex-1 font-sans text-[13px] text-[#8A8680] group-hover:text-[#F0EDE6] transition-colors">
                Agent dashboard
              </span>
              <ChevronRight size={13} className="text-[#3A3A3A]" />
            </Link>
          )}
        </div>

        {/* ── Danger zone ──────────────────────────────────────────────────── */}
        <div className="bg-[#141414] border border-white/[0.07] rounded-[10px] p-5">
          <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#3A3A3A] mb-4">Session</p>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={signOut}
            className="flex items-center gap-2.5 font-sans text-[13px] text-[#5A5750]
                       hover:text-red-400 cursor-pointer bg-transparent border-none transition-colors">
            <LogOut size={15} /> Sign out of WaziRent
          </motion.button>
        </div>

      </div>
    </div>
  );
}

