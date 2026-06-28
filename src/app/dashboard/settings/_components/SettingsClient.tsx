"use client";

import { useState, useTransition, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  User, Lock, CreditCard, Camera, CheckCircle2,
  AlertCircle, Loader2, Eye, EyeOff, X,
} from "lucide-react";
import { updateProfile, changePassword, cancelSubscription } from "@/actions/settings";
import type { ProfileData, SubscriptionInfo } from "@/actions/settings";

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750] mb-1.5">
      {children}
    </p>
  );
}

function Input({
  type = "text", value, onChange, placeholder, disabled, className = "",
}: {
  type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; disabled?: boolean; className?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full h-10 px-3.5 bg-[#1A1A1A] border border-white/[0.07] rounded-[6px]
                  font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A]
                  focus:outline-none focus:border-[rgba(201,168,76,0.3)]
                  disabled:opacity-50 transition-colors ${className}`}
    />
  );
}

function Textarea({
  value, onChange, placeholder, rows = 3, disabled,
}: {
  value: string; onChange: (v: string) => void;
  placeholder?: string; rows?: number; disabled?: boolean;
}) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      className="w-full px-3.5 py-2.5 bg-[#1A1A1A] border border-white/[0.07] rounded-[6px]
                 font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A] leading-relaxed
                 focus:outline-none focus:border-[rgba(201,168,76,0.3)]
                 disabled:opacity-50 transition-colors resize-none"
    />
  );
}

function SaveButton({
  loading, label = "Save changes", onClick,
}: { loading: boolean; label?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-2 h-10 px-5 bg-[#C9A84C] text-[#0F0F0F]
                 font-sans text-[13px] font-bold rounded-[6px]
                 hover:bg-[#E2C47A] transition-colors cursor-pointer
                 disabled:opacity-60 disabled:cursor-not-allowed">
      {loading && <Loader2 size={13} className="animate-spin" />}
      {loading ? "Saving…" : label}
    </button>
  );
}

function Toast({ type, message, onClose }: {
  type: "success" | "error"; message: string; onClose: () => void;
}) {
  return (
    <div className={`flex items-center gap-2 p-3 rounded-[6px] text-[12px] font-sans
                     ${type === "success"
                       ? "bg-green-500/10 border border-green-500/20 text-green-400"
                       : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
      {type === "success"
        ? <CheckCircle2 size={14} />
        : <AlertCircle   size={14} />
      }
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="cursor-pointer opacity-70 hover:opacity-100">
        <X size={12} />
      </button>
    </div>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

type Tab = "profile" | "security" | "subscription";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "profile",      label: "Profile",      icon: User },
  { id: "security",     label: "Security",     icon: Lock },
  { id: "subscription", label: "Subscription", icon: CreditCard },
];

// ─── Profile tab ─────────────────────────────────────────────────────────────

function ProfileTab({ profile }: { profile: ProfileData }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [toast,   setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [name,  setName]  = useState(profile.name  ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [bio,   setBio]   = useState(profile.bio   ?? "");
  const [image, setImage] = useState(profile.image ?? "");

  async function handleSave() {
    setToast(null);
    start(async () => {
      const res = await updateProfile({ name, phone, bio, image });
      if (res.ok) {
        setToast({ type: "success", msg: "Profile updated." });
        router.refresh();
      } else {
        setToast({ type: "error", msg: res.error });
      }
    });
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {toast && (
        <Toast type={toast.type} message={toast.msg} onClose={() => setToast(null)} />
      )}

      {/* Avatar */}
      <div>
        <Label>Profile photo</Label>
        <div className="flex items-center gap-4 mt-1">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-[rgba(201,168,76,0.08)]
                          border border-[#C9A84C]/20 flex items-center justify-center shrink-0">
            {image ? (
              <Image src={image} alt="" width={64} height={64} className="w-full h-full object-cover" />
            ) : (
              <span className="font-serif text-[22px] text-[#C9A84C]">
                {(name || profile.email)[0].toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1">
            <Input
              value={image}
              onChange={setImage}
              placeholder="Paste image URL…"
              disabled={pending}
            />
            <p className="font-sans text-[10px] text-[#3A3A3A] mt-1">
              Paste a direct image URL (https://…)
            </p>
          </div>
        </div>
      </div>

      {/* Name */}
      <div>
        <Label>Full name</Label>
        <Input value={name} onChange={setName} placeholder="Your name" disabled={pending} />
      </div>

      {/* Email — read-only */}
      <div>
        <Label>Email</Label>
        <Input value={profile.email} onChange={() => {}} disabled className="opacity-40 cursor-not-allowed" />
        <p className="font-sans text-[10px] text-[#3A3A3A] mt-1">
          Email cannot be changed from here.
        </p>
      </div>

      {/* Phone */}
      <div>
        <Label>Phone number</Label>
        <Input
          value={phone} onChange={setPhone}
          placeholder="+254 7XX XXX XXX"
          disabled={pending}
        />
      </div>

      {/* Bio */}
      <div>
        <Label>About / Bio</Label>
        <Textarea
          value={bio} onChange={setBio}
          placeholder="A short description about you or your agency…"
          disabled={pending}
        />
        <p className="font-sans text-[10px] text-[#3A3A3A] mt-1">
          Shown on your public profile. Requires <code className="text-[#5A5750]">bio String?</code> in your User schema.
        </p>
      </div>

      <div>
        <SaveButton loading={pending} onClick={handleSave} />
      </div>
    </div>
  );
}

// ─── Security tab ─────────────────────────────────────────────────────────────

function SecurityTab() {
  const [pending, start] = useTransition();
  const [toast,   setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [current,  setCurrent]  = useState("");
  const [newPass,  setNewPass]  = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showCur,  setShowCur]  = useState(false);
  const [showNew,  setShowNew]  = useState(false);

  async function handleSave() {
    setToast(null);
    start(async () => {
      const res = await changePassword({
        currentPassword: current,
        newPassword:     newPass,
        confirmPassword: confirm,
      });
      if (res.ok) {
        setToast({ type: "success", msg: "Password changed successfully." });
        setCurrent(""); setNewPass(""); setConfirm("");
      } else {
        setToast({ type: "error", msg: res.error });
      }
    });
  }

  function PasswordField({
    label, value, onChange, show, onToggle, placeholder,
  }: {
    label: string; value: string; onChange: (v: string) => void;
    show: boolean; onToggle: () => void; placeholder?: string;
  }) {
    return (
      <div>
        <Label>{label}</Label>
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder ?? "••••••••"}
            disabled={pending}
            className="w-full h-10 px-3.5 pr-10 bg-[#1A1A1A] border border-white/[0.07] rounded-[6px]
                       font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A]
                       focus:outline-none focus:border-[rgba(201,168,76,0.3)]
                       disabled:opacity-50 transition-colors"
          />
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3A3A3A]
                       hover:text-[#8A8680] transition-colors cursor-pointer">
            {show ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {toast && (
        <Toast type={toast.type} message={toast.msg} onClose={() => setToast(null)} />
      )}

      <div className="p-4 rounded-[8px] bg-[#1A1A1A] border border-white/[0.05]">
        <p className="font-sans text-[12px] text-[#8A8680] leading-relaxed">
          Choose a strong password with at least 8 characters. You&apos;ll need your
          current password to make changes.
        </p>
      </div>

      <PasswordField
        label="Current password"
        value={current} onChange={setCurrent}
        show={showCur}  onToggle={() => setShowCur(p => !p)}
      />

      <PasswordField
        label="New password"
        value={newPass} onChange={setNewPass}
        show={showNew}  onToggle={() => setShowNew(p => !p)}
        placeholder="At least 8 characters"
      />

      <div>
        <Label>Confirm new password</Label>
        <Input
          type="password"
          value={confirm} onChange={setConfirm}
          placeholder="Repeat new password"
          disabled={pending}
        />
        {confirm && newPass && confirm !== newPass && (
          <p className="font-sans text-[11px] text-red-400 mt-1 flex items-center gap-1">
            <AlertCircle size={11} /> Passwords do not match
          </p>
        )}
      </div>

      <div>
        <SaveButton loading={pending} label="Change password" onClick={handleSave} />
      </div>
    </div>
  );
}

// ─── Subscription tab ─────────────────────────────────────────────────────────

const PLAN_LABELS: Record<string, string> = {
  STARTER: "Starter",
  PRO:     "Pro",
  FREE:    "Free",
};

function SubscriptionTab({
  profile,
  subscription,
}: {
  profile: ProfileData;
  subscription: SubscriptionInfo;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [toast,   setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const plan   = subscription.plan ?? "FREE";
  const status = subscription.status;

  async function handleCancel() {
    if (!confirm("Cancel your subscription? You'll lose access to premium features at end of period."))
      return;
    setToast(null);
    start(async () => {
      const res = await cancelSubscription();
      if (res.ok) {
        setToast({ type: "success", msg: "Subscription cancelled." });
        router.refresh();
      } else {
        setToast({ type: "error", msg: res.error });
      }
    });
  }

  const isActive = status === "ACTIVE";

  return (
    <div className="flex flex-col gap-5 max-w-lg">
      {toast && (
        <Toast type={toast.type} message={toast.msg} onClose={() => setToast(null)} />
      )}

      {/* Current plan card */}
      <div className="p-5 rounded-[10px] bg-[rgba(201,168,76,0.04)] border border-[rgba(201,168,76,0.18)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750] mb-1">
              Current plan
            </p>
            <p className="font-serif text-[26px] font-light text-[#C9A84C]">
              {PLAN_LABELS[plan] ?? plan}
            </p>
          </div>
          <span className={`mt-1 px-2.5 py-1 rounded-full font-sans text-[10px] font-medium
                            ${isActive
                              ? "bg-green-500/10 text-green-400 border border-green-500/20"
                              : "bg-[#1A1A1A] text-[#5A5750] border border-white/[0.08]"}`}>
            {status === "ACTIVE"     ? "Active"
           : status === "CANCELLED" ? "Cancelled"
           : "No subscription"}
          </span>
        </div>

        {subscription.nextPaymentDate && isActive && (
          <p className="font-sans text-[12px] text-[#8A8680] mt-3">
            Next billing:{" "}
            <span className="text-[#F0EDE6]">
              {new Date(subscription.nextPaymentDate).toLocaleDateString("en-KE", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </span>
          </p>
        )}
      </div>

      {/* Plan features — static copy based on plan */}
      {plan === "FREE" || !isActive ? (
        <div className="p-4 rounded-[8px] bg-[#1A1A1A] border border-white/[0.05]">
          <p className="font-sans text-[13px] text-[#8A8680] leading-relaxed">
            You&apos;re on the free plan. Upgrade to list more properties, get featured
            placement, and unlock advanced analytics.
          </p>
          <a
            href="/pricing"
            className="inline-block mt-3 px-4 py-2 bg-[#C9A84C] text-[#0F0F0F]
                       font-sans text-[12px] font-bold rounded-[6px]
                       hover:bg-[#E2C47A] transition-colors no-underline">
            View plans
          </a>
        </div>
      ) : (
        <div className="p-4 rounded-[8px] bg-[#1A1A1A] border border-white/[0.05]">
          <p className="font-sans text-[12px] text-[#8A8680] leading-relaxed">
            Need to cancel? Your access will remain active until the end of the current
            billing period.
          </p>
          <button
            onClick={handleCancel}
            disabled={pending}
            className="mt-3 flex items-center gap-2 px-4 py-2 rounded-[6px] border
                       border-red-500/20 bg-red-500/5 font-sans text-[12px] text-red-400
                       hover:border-red-500/30 hover:bg-red-500/10 transition-colors
                       cursor-pointer disabled:opacity-50">
            {pending && <Loader2 size={12} className="animate-spin" />}
            {pending ? "Cancelling…" : "Cancel subscription"}
          </button>
        </div>
      )}

      {/* Role badge */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/[0.05]">
        <p className="font-sans text-[11px] text-[#3A3A3A]">Account type:</p>
        <span className="font-sans text-[11px] font-medium text-[#8A8680] uppercase tracking-wide">
          {profile.role}
        </span>
      </div>
    </div>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────

export default function SettingsClient({
  profile,
  subscription,
}: {
  profile: ProfileData;
  subscription: SubscriptionInfo;
}) {
  const [tab, setTab] = useState<Tab>("profile");
  const ActiveIcon = TABS.find(t => t.id === tab)!.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">

      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-[28px] font-light text-[#F0EDE6]">Settings</h1>
        <p className="font-sans text-[13px] text-[#5A5750] mt-1">
          Manage your profile, security, and subscription
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-6">

        {/* Sidebar tabs */}
        <nav className="flex sm:flex-col gap-1 sm:w-44 shrink-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-[7px]
                          font-sans text-[13px] transition-all cursor-pointer text-left w-full
                          ${tab === id
                            ? "bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] text-[#C9A84C]"
                            : "text-[#5A5750] hover:text-[#F0EDE6] hover:bg-white/[0.04] border border-transparent"}`}>
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>

        {/* Panel */}
        <div className="flex-1 min-w-0 bg-[#141414] border border-white/[0.07] rounded-[10px] p-6">
          {tab === "profile"      && <ProfileTab      profile={profile} />}
          {tab === "security"     && <SecurityTab />}
          {tab === "subscription" && <SubscriptionTab profile={profile} subscription={subscription} />}
        </div>
      </div>
    </div>
  );
}

