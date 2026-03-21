"use client";

import { useState, useTransition } from "react";
import { Globe, ListChecks, Star, AlertTriangle, Loader2, Save } from "lucide-react";
import { updateSettings } from "@/actions/admin";
import { toast } from "sonner";

interface Props {
  settings: Record<string, string>;
}

function Section({
  icon: Icon,
  title,
  description,
  children,
  accent = "#5A5750",
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ background: "#161616", borderColor: "rgba(255,255,255,0.06)" }}
    >
      <div
        className="px-6 py-4 border-b flex items-center gap-3"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: `${accent}15` }}
        >
          <Icon size={14} style={{ color: accent }} />
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: "#F0EDE6" }}>{title}</p>
          <p className="text-xs" style={{ color: "#5A5750" }}>{description}</p>
        </div>
      </div>
      <div className="px-6 py-5 space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  hint,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium" style={{ color: "#8A8680" }}>
        {label}
      </label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-lg text-sm outline-none"
        style={{
          background: "#0F0F0F",
          border: "1px solid rgba(255,255,255,0.08)",
          color: "#F0EDE6",
        }}
      />
      {hint && <p className="text-[11px]" style={{ color: "#5A5750" }}>{hint}</p>}
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm" style={{ color: "#F0EDE6" }}>{label}</p>
        {hint && <p className="text-xs mt-0.5" style={{ color: "#5A5750" }}>{hint}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="relative w-11 h-6 rounded-full transition-colors shrink-0"
        style={{ background: checked ? "#C9A84C" : "rgba(255,255,255,0.1)" }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform"
          style={{
            background: "#fff",
            transform: checked ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </button>
    </div>
  );
}

export function SettingsForm({ settings }: Props) {
  const [pending, startTransition] = useTransition();

  // Platform
  const [platformName,  setPlatformName]  = useState(settings["platform.name"]  ?? "Nyumba");
  const [contactEmail,  setContactEmail]  = useState(settings["platform.contactEmail"] ?? "");
  const [supportPhone,  setSupportPhone]  = useState(settings["platform.supportPhone"] ?? "");

  // Listings
  const [autoApprove,  setAutoApprove]  = useState(settings["listings.autoApprove"] === "true");
  const [maxImages,    setMaxImages]    = useState(settings["listings.maxImages"] ?? "10");
  const [requirePhone, setRequirePhone] = useState(settings["listings.requirePhone"] === "true");

  // Featured pricing
  const [price7,  setPrice7]  = useState(settings["featured.price7d"]  ?? "1500");
  const [price14, setPrice14] = useState(settings["featured.price14d"] ?? "2500");
  const [price30, setPrice30] = useState(settings["featured.price30d"] ?? "4000");
  const [price90, setPrice90] = useState(settings["featured.price90d"] ?? "9000");

  // Maintenance
  const [maintenance, setMaintenance] = useState(settings["platform.maintenance"] === "true");

  function save() {
    const data: Record<string, string> = {
      "platform.name":          platformName,
      "platform.contactEmail":  contactEmail,
      "platform.supportPhone":  supportPhone,
      "listings.autoApprove":   String(autoApprove),
      "listings.maxImages":     maxImages,
      "listings.requirePhone":  String(requirePhone),
      "featured.price7d":       price7,
      "featured.price14d":      price14,
      "featured.price30d":      price30,
      "featured.price90d":      price90,
      "platform.maintenance":   String(maintenance),
    };

    startTransition(async () => {
      const res = await updateSettings(data);
      if (res.ok) toast.success("Settings saved.");
      else toast.error(res.error ?? "Failed to save settings.");
    });
  }

  return (
    <div className="space-y-6">
      {/* Platform */}
      <Section
        icon={Globe}
        title="Platform"
        description="Basic platform identity and contact info."
        accent="#60A5FA"
      >
        <Field label="Platform Name" name="name" value={platformName} onChange={setPlatformName} placeholder="Nyumba" />
        <Field label="Contact Email" name="contactEmail" value={contactEmail} onChange={setContactEmail} type="email" placeholder="admin@example.com" />
        <Field label="Support Phone" name="supportPhone" value={supportPhone} onChange={setSupportPhone} placeholder="+254 700 000000" />
      </Section>

      {/* Listings */}
      <Section
        icon={ListChecks}
        title="Listings"
        description="Controls for how listings are submitted and managed."
        accent="#34D399"
      >
        <Toggle
          label="Auto-approve listings"
          hint="Skip the PENDING queue — listings go ACTIVE immediately."
          checked={autoApprove}
          onChange={setAutoApprove}
        />
        <Toggle
          label="Require phone for leads"
          hint="Agents must have a verified phone before leads are forwarded."
          checked={requirePhone}
          onChange={setRequirePhone}
        />
        <Field
          label="Max images per listing"
          name="maxImages"
          value={maxImages}
          onChange={setMaxImages}
          type="number"
          hint="Agents cannot upload more than this many images."
        />
      </Section>

      {/* Featured pricing */}
      <Section
        icon={Star}
        title="Featured Pricing (KES)"
        description="Set the prices agents pay for featured placement."
        accent="#C9A84C"
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="7-day package"  name="price7"  value={price7}  onChange={setPrice7}  type="number" />
          <Field label="14-day package" name="price14" value={price14} onChange={setPrice14} type="number" />
          <Field label="30-day package" name="price30" value={price30} onChange={setPrice30} type="number" />
          <Field label="90-day package" name="price90" value={price90} onChange={setPrice90} type="number" />
        </div>
      </Section>

      {/* Danger zone */}
      <Section
        icon={AlertTriangle}
        title="Danger Zone"
        description="Actions that affect all users immediately."
        accent="#F87171"
      >
        <Toggle
          label="Maintenance mode"
          hint="When on, visitors see a maintenance page. Admin access is unaffected."
          checked={maintenance}
          onChange={setMaintenance}
        />
      </Section>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={pending}
          className="flex items-center gap-2 px-6 h-10 rounded-lg text-sm font-medium transition-opacity disabled:opacity-60"
          style={{ background: "#C9A84C", color: "#0F0F0F" }}
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save Settings
        </button>
      </div>
    </div>
  );
}

