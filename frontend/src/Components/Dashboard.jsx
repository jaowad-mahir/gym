import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Dumbbell, LogOut, CalendarCheck, CreditCard } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ memberships: [], payments: [] });
  const [plans, setPlans] = useState([]);
  const [msg, setMsg] = useState("");

  const load = () => api("/me/dashboard").then(setData).catch((e) => setMsg(e.message));
  useEffect(() => {
    load();
    api("/public/plans").then(setPlans).catch(() => {});
  }, []);

  const subscribe = async (plan_id) => {
    try {
      const r = await api("/me/subscribe", { method: "POST", body: { plan_id, method: "cash" } });
      setMsg(r.message);
      load();
    } catch (e) { setMsg(e.message); }
  };

  const badge = (s) =>
    ({ active: "bg-lime-400/15 text-lime-400", paid: "bg-lime-400/15 text-lime-400", pending: "bg-yellow-400/15 text-yellow-300" }[s] ||
      "bg-red-500/15 text-red-300");

  return (
    <div className="min-h-screen bg-[#10110f] px-5 py-8 text-white sm:px-8 lg:px-16">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-black"><Dumbbell size={22} /></div>
            <span className="text-xl font-black">GYM<span className="text-lime-400">FLOW</span></span>
          </Link>
          <div className="flex items-center gap-3">
            {user.role === "admin" && <Link to="/admin" className="rounded-full bg-lime-400 px-4 py-2 text-sm font-bold text-black">Admin Panel</Link>}
            <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm hover:border-lime-400 hover:text-lime-400">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>

        <h1 className="mt-8 text-3xl font-black">Hello, {user.name} 👋</h1>
        {msg && <p className="mt-4 rounded-lg border border-lime-400/30 bg-lime-400/10 px-4 py-3 text-sm text-lime-300">{msg}</p>}

        <h2 className="mt-10 mb-4 flex items-center gap-2 text-lg font-bold"><CalendarCheck size={20} className="text-lime-400" /> My Memberships</h2>
        <div className="space-y-3">
          {data.memberships.length === 0 && <p className="text-sm text-gray-500">No membership yet. Choose a plan below.</p>}
          {data.memberships.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div>
                <p className="font-bold">{m.plan_name} <span className="text-gray-500">· ৳{m.price}</span></p>
                <p className="text-xs text-gray-400">{String(m.start_date).slice(0, 10)} → {String(m.end_date).slice(0, 10)}{m.trainer_name && ` · Trainer: ${m.trainer_name}`}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badge(m.status)}`}>{m.status}</span>
            </div>
          ))}
        </div>

        <h2 className="mt-10 mb-4 text-lg font-bold">Choose a Plan</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {plans.map((p) => (
            <div key={p.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="font-bold">{p.name}</p>
              <p className="text-2xl font-black text-lime-400">৳{Number(p.price).toLocaleString()}</p>
              <p className="mb-4 text-xs text-gray-400">{p.duration_days} days</p>
              <button onClick={() => subscribe(p.id)} className="w-full rounded-xl bg-lime-400 py-2.5 text-sm font-bold text-black hover:bg-lime-300">Subscribe</button>
            </div>
          ))}
        </div>

        <h2 className="mt-10 mb-4 flex items-center gap-2 text-lg font-bold"><CreditCard size={20} className="text-lime-400" /> Payments</h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-gray-400"><tr><th className="p-4">Date</th><th className="p-4">Amount</th><th className="p-4">Method</th><th className="p-4">Status</th></tr></thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p.id} className="border-t border-white/5">
                  <td className="p-4">{String(p.created_at).slice(0, 10)}</td><td className="p-4">৳{p.amount}</td>
                  <td className="p-4 capitalize">{p.method}</td>
                  <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs capitalize ${badge(p.status)}`}>{p.status}</span></td>
                </tr>
              ))}
              {data.payments.length === 0 && <tr><td colSpan={4} className="p-4 text-gray-500">No payments yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
