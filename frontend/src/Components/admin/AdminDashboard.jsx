import { useEffect, useState } from "react";
import { Users, CalendarCheck, UserCheck, Banknote, Mail } from "lucide-react";
import { api } from "../../lib/api";

const AdminDashboard = () => {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/admin/stats").then(setS).catch((e) => setErr(e.message)); }, []);

  if (err) return <p className="text-red-300">{err}</p>;
  if (!s) return <p className="text-gray-400">Loading...</p>;

  const cards = [
    { label: "Total Members", value: s.members, icon: Users },
    { label: "Active Memberships", value: s.active, icon: CalendarCheck },
    { label: "Trainers", value: s.trainers, icon: UserCheck },
    { label: "Revenue", value: `৳${Number(s.revenue).toLocaleString()}`, icon: Banknote },
    { label: "Unread Messages", value: s.unread, icon: Mail },
  ];
  const max = Math.max(...s.monthly.map((m) => Number(m.total)), 1);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-black">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400"><Icon size={20} /></div>
            <p className="text-2xl font-black">{value}</p>
            <p className="text-xs text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:col-span-2">
          <h2 className="mb-6 font-bold">Monthly Revenue</h2>
          <div className="flex h-52 items-end gap-3">
            {s.monthly.length === 0 && <p className="text-sm text-gray-500">No paid payments yet.</p>}
            {s.monthly.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[10px] text-gray-400">৳{Number(m.total).toLocaleString()}</span>
                <div className="w-full rounded-t-lg bg-lime-400" style={{ height: `${(Number(m.total) / max) * 100}%`, minHeight: 4 }} />
                <span className="text-[10px] text-gray-500">{m.month}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="mb-4 font-bold">New Members</h2>
          <ul className="space-y-3">
            {s.recent.map((u) => (
              <li key={u.id} className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lime-400/15 font-bold text-lime-400">{u.name[0]}</div>
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{u.name}</p><p className="truncate text-xs text-gray-500">{u.email}</p></div>
              </li>
            ))}
            {s.recent.length === 0 && <p className="text-sm text-gray-500">No members yet.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
