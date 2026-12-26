"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { updateProfile, changePassword, cancelSubscription } from "@/actions/settings";
import type { ProfileData, SubscriptionInfo } from "@/actions/settings";
import { cn } from "@/lib/utils";

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750]">
      {children}
    </p>
  );
}

function Input({
  type = "text",
  value,
  onChange,
  placeholder,
  disabled,
  className = "",
}: {
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={cn(
        "h-10 w-full rounded-[6px] border border-white/[0.07] bg-[#1A1A1A] px-3.5",
        "font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A]",
        "transition-colors focus:border-[rgba(201,168,76,0.3)] focus:outline-none disabled:opacity-50",
        className,
      )}
    />
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      className="w-full resize-none rounded-[6px] border border-white/[0.07] bg-[#1A1A1A] px-3.5 py-2.5
                 font-sans text-[13px] leading-relaxed text-[#F0EDE6] placeholder:text-[#3A3A3A]
                 transition-colors focus:border-[rgba(201,168,76,0.3)] focus:outline-none disabled:opacity-50"
    />
  );
}

function SaveButton({
  loading,
  label = "Save changes",
  onClick,
}: {
  loading: boolean;
  label?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex h-10 cursor-pointer items-center gap-2 rounded-[6px] bg-[#C9A84C] px-5
                 font-sans text-[13px] font-bold text-[#0F0F0F] transition-colors
                 hover:bg-[#E2C47A] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading && <Loader2 size={13} className="animate-spin" />}
      {loading ? "Saving…" : label}
    </button>
  );
}

function Toast({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-[6px] p-3 font-sans text-[12px]",
        type === "success"
          ? "border border-green-500/20 bg-green-500/10 text-green-400"
          : "border border-red-500/20 bg-red-500/10 text-red-400",
      )}
    >
      {type === "success" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss message"
        className="cursor-pointer opacity-70 hover:opacity-100"
      >
        <X size={12} />
      </button>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "••••••••"}
          disabled={disabled}
          className="h-10 w-full rounded-[6px] border border-white/[0.07] bg-[#1A1A1A] px-3.5 pr-10
                     font-sans text-[13px] text-[#F0EDE6] placeholder:text-[#3A3A3A]
                     transition-colors focus:border-[rgba(201,168,76,0.3)] focus:outline-none disabled:opacity-50"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#3A3A3A]
                     transition-colors hover:text-[#8A8680]"
        >
          {show ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
      </div>
    </div>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

type Tab = "profile" | "security" | "subscription";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Lock },
  { id: "subscription", label: "Subscription", icon: CreditCard },
];

// ─── Profile tab ─────────────────────────────────────────────────────────────

function ProfileTab({ profile }: { profile: ProfileData }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [name, setName] = useState(profile.name ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [image, setImage] = useState(profile.image ?? "");

  function handleSave() {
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
    <div className="flex max-w-2xl flex-col gap-6">
      {toast && <Toast type={toast.type} message={toast.msg} onClose={() => setToast(null)} />}

      <div>
        <Label>Profile photo</Label>
        <div className="mt-1 flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C9A84C]/20 bg-[rgba(201,168,76,0.08)]">
            {image ? (
              <Image src={image} alt="" width={64} height={64} className="h-full w-full object-cover" />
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
            <p className="mt-1 font-sans text-[10px] text-[#3A3A3A]">
              Paste a direct image URL (https://…)
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <Label>Full name</Label>
          <Input value={name} onChange={setName} placeholder="Your name" disabled={pending} />
        </div>

        <div>
          <Label>Phone number</Label>
          <Input
            value={phone}
            onChange={setPhone}
            placeholder="+254 7XX XXX XXX"
            disabled={pending}
          />
        </div>
      </div>

      <div>
        <Label>Email</Label>
        <Input
          value={profile.email}
          onChange={() => {}}
          disabled
          className="cursor-not-allowed opacity-40"
        />
        <p className="mt-1 font-sans text-[10px] text-[#3A3A3A]">
          Email cannot be changed from here.
        </p>
      </div>

      <div>
        <Label>About / Bio</Label>
        <Textarea
          value={bio}
          onChange={setBio}
          placeholder="A short description about you or your agency…"
          disabled={pending}
        />
        <p className="mt-1 font-sans text-[10px] text-[#3A3A3A]">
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
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);

  function handleSave() {
    setToast(null);
    start(async () => {
      const res = await changePassword({
        currentPassword: current,
        newPassword: newPass,
        confirmPassword: confirm,
      });
      if (res.ok) {
        setToast({ type: "success", msg: "Password changed successfully." });
        setCurrent("");
        setNewPass("");
        setConfirm("");
      } else {
        setToast({ type: "error", msg: res.error });
      }
    });
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {toast && <Toast type={toast.type} message={toast.msg} onClose={() => setToast(null)} />}

      <div className="rounded-[8px] border border-white/[0.05] bg-[#1A1A1A] p-4">
        <p className="font-sans text-[12px] leading-relaxed text-[#8A8680]">
          Choose a strong password with at least 8 characters. You&apos;ll need your current
          password to make changes.
        </p>
      </div>

      <PasswordField
        label="Current password"
        value={current}
        onChange={setCurrent}
        show={showCur}
        onToggle={() => setShowCur((p) => !p)}
        disabled={pending}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <PasswordField
          label="New password"
          value={newPass}
          onChange={setNewPass}
          show={showNew}
          onToggle={() => setShowNew((p) => !p)}
          placeholder="At least 8 characters"
          disabled={pending}
        />

        <div>
          <Label>Confirm new password</Label>
          <Input
            type="password"
            value={confirm}
            onChange={setConfirm}
            placeholder="Repeat new password"
            disabled={pending}
          />
          {confirm && newPass && confirm !== newPass && (
            <p className="mt-1 flex items-center gap-1 font-sans text-[11px] text-red-400">
              <AlertCircle size={11} /> Passwords do not match
            </p>
          )}
        </div>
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
  PRO: "Pro",
  FREE: "Free",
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
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [cancelledOptimistically, setCancelledOptimistically] = useState(false);

  const plan = subscription.plan ?? "FREE";
  const status = cancelledOptimistically ? "CANCELLED" : subscription.status;
  const isActive = status === "ACTIVE";

  function handleCancel() {
    if (
      !window.confirm(
        "Cancel your subscription? You'll lose access to premium features at end of period.",
      )
    ) {
      return;
    }
    setToast(null);
    start(async () => {
      const res = await cancelSubscription();
      if (res.ok) {
        setCancelledOptimistically(true);
        setToast({ type: "success", msg: "Subscription cancelled." });
        router.refresh();
      } else {
        setToast({ type: "error", msg: res.error });
      }
    });
  }

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      {toast && <Toast type={toast.type} message={toast.msg} onClose={() => setToast(null)} />}

      <div className="rounded-[10px] border border-[rgba(201,168,76,0.18)] bg-[rgba(201,168,76,0.04)] p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 font-sans text-[11px] uppercase tracking-[0.08em] text-[#5A5750]">
              Current plan
            </p>
            <p className="font-serif text-[26px] font-light text-[#C9A84C]">
              {PLAN_LABELS[plan] ?? plan}
            </p>
          </div>
          <span
            className={cn(
              "mt-1 rounded-full px-2.5 py-1 font-sans text-[10px] font-medium",
              isActive
                ? "border border-green-500/20 bg-green-500/10 text-green-400"
                : "border border-white/[0.08] bg-[#1A1A1A] text-[#5A5750]",
            )}
          >
            {status === "ACTIVE"
              ? "Active"
              : status === "CANCELLED"
                ? "Cancelled"
                : "No subscription"}
          </span>
        </div>

        {subscription.nextPaymentDate && isActive && (
          <p className="mt-3 font-sans text-[12px] text-[#8A8680]">
            Next billing:{" "}
            <span className="text-[#F0EDE6]">
              {new Date(subscription.nextPaymentDate).toLocaleDateString("en-KE", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </p>
        )}
      </div>

      {plan === "FREE" || !isActive ? (
        <div className="rounded-[8px] border border-white/[0.05] bg-[#1A1A1A] p-4">
          <p className="font-sans text-[13px] leading-relaxed text-[#8A8680]">
            You&apos;re on the free plan. Upgrade to list more properties, get featured placement,
            and unlock advanced analytics.
          </p>
          <Link
            href="/pricing"
            className="mt-3 inline-block rounded-[6px] bg-[#C9A84C] px-4 py-2 font-sans
                       text-[12px] font-bold text-[#0F0F0F] no-underline transition-colors hover:bg-[#E2C47A]"
          >
            View plans
          </Link>
        </div>
      ) : (
        <div className="rounded-[8px] border border-white/[0.05] bg-[#1A1A1A] p-4">
          <p className="font-sans text-[12px] leading-relaxed text-[#8A8680]">
            Need to cancel? Your access will remain active until the end of the current billing
            period.
          </p>
          <button
            type="button"
            onClick={handleCancel}
            disabled={pending}
            className="mt-3 flex cursor-pointer items-center gap-2 rounded-[6px] border border-red-500/20
                       bg-red-500/5 px-4 py-2 font-sans text-[12px] text-red-400 transition-colors
                       hover:border-red-500/30 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending && <Loader2 size={12} className="animate-spin" />}
            {pending ? "Cancelling…" : "Cancel subscription"}
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-white/[0.05] pt-2">
        <p className="font-sans text-[11px] text-[#3A3A3A]">Account type:</p>
        <span className="font-sans text-[11px] font-medium uppercase tracking-wide text-[#8A8680]">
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

  return (
    <div className="w-full pb-20">
      <div className="mb-8">
        <h1 className="font-serif text-[28px] font-light text-[#F0EDE6]">Settings</h1>
        <p className="mt-1 font-sans text-[13px] text-[#5A5750]">
          Manage your profile, security, and subscription
        </p>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row">
        <nav className="flex shrink-0 gap-1 sm:w-48 sm:flex-col">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3.5 py-2.5 text-left font-sans text-[13px] transition-all",
                tab === id
                  ? "border border-[rgba(201,168,76,0.2)] bg-[rgba(201,168,76,0.08)] text-[#C9A84C]"
                  : "border border-transparent text-[#5A5750] hover:bg-white/[0.04] hover:text-[#F0EDE6]",
              )}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1 rounded-[10px] border border-white/[0.07] bg-[#141414] p-6">
          {tab === "profile" && (
            <ProfileTab
              key={`${profile.id}-${profile.name ?? ""}-${profile.phone ?? ""}-${profile.bio ?? ""}-${profile.image ?? ""}`}
              profile={profile}
            />
          )}
          {tab === "security" && <SecurityTab />}
          {tab === "subscription" && (
            <SubscriptionTab
              key={`${subscription.plan ?? "FREE"}-${subscription.status ?? "NONE"}-${subscription.nextPaymentDate ?? ""}`}
              profile={profile}
              subscription={subscription}
            />
          )}
        </div>
      </div>
    </div>
  );
}

