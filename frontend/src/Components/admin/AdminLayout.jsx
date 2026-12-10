import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router";
import { Dumbbell, LayoutDashboard, Users, Tag, UserCheck, CalendarCheck, CreditCard, Mail, LogOut, Menu, X, Globe } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/plans", label: "Plans", icon: Tag },
  { to: "/admin/trainers", label: "Trainers", icon: UserCheck },
  { to: "/admin/memberships", label: "Memberships", icon: CalendarCheck },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#10110f] text-white">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-white/10 bg-[#0c0d0b] p-5 transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <Link to="/" className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-black"><Dumbbell size={22} /></div>
          <div><p className="text-lg font-black leading-none">GYM<span className="text-lime-400">FLOW</span></p><p className="text-[10px] uppercase tracking-widest text-gray-500">Admin Panel</p></div>
        </Link>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? "bg-lime-400 text-black" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 space-y-2">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-white/5"><Globe size={18} /> View Website</Link>
          <button onClick={() => { logout(); navigate("/login"); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-300 hover:bg-red-500/10"><LogOut size={18} /> Logout</button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#10110f]/95 px-5 py-4 backdrop-blur lg:px-8">
          <button className="lg:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          <p className="hidden text-sm text-gray-400 lg:block">Welcome back, <span className="font-semibold text-white">{user.name}</span></p>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lime-400 font-bold text-black">{user.name[0]?.toUpperCase()}</div>
        </header>
        <main className="p-5 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
};

export default AdminLayout;
