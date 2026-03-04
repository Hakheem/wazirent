import { ShieldAlert } from "lucide-react";

interface Props {
  user: { name?: string | null; email?: string | null; image?: string | null };
}

export function AdminTopbar({ user }: Props) {
  return (
    <header
      className="h-16 flex items-center justify-between px-6 border-b shrink-0"
      style={{ borderColor: "rgba(255,255,255,0.06)", backgroundColor: "#0F0F0F" }}
    >
      <div className="flex items-center gap-2 text-xs" style={{ color: "#8A8680" }}>
        <ShieldAlert size={13} style={{ color: "#C9A84C" }} />
        Admin Console
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-xs font-medium" style={{ color: "#F0EDE6" }}>{user.name}</p>
          <p className="text-[11px]" style={{ color: "#5A5750" }}>{user.email}</p>
        </div>
        {user.image ? (
          <img src={user.image} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "rgba(201,168,76,0.15)", color: "#C9A84C" }}>
            {user.name?.[0]?.toUpperCase() ?? "A"}
          </div>
        )}
      </div>
    </header>
  );
}

