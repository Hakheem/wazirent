import prisma from "@/lib/prisma";
import { SettingsForm } from "./_components/SettingsForm";

export const metadata = { title: "Settings · Admin" };

// Fetch all settings as a key-value map
async function getSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-serif" style={{ color: "#F0EDE6" }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: "#8A8680" }}>
          Platform-wide configuration.
        </p>
      </div>

      <SettingsForm settings={settings} />
    </div>
  );
}