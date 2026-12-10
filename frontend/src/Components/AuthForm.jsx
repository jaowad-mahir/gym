import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Dumbbell, Mail, Lock, User, Phone, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const inputCls =
  "w-full rounded-xl border border-white/10 bg-[#10110f] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-lime-400";

const Field = ({ icon: Icon, ...props }) => (
  <div className="relative">
    <Icon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
    <input {...props} className={inputCls} />
  </div>
);

const AuthForm = ({ mode }) => {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = isLogin ? await login(form.email, form.password) : await register(form);
      navigate(u.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#10110f] px-5 py-16 text-white">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400 text-black">
            <Dumbbell size={25} strokeWidth={2.5} />
          </div>
          <span className="text-2xl font-black tracking-tight">GYM<span className="text-lime-400">FLOW</span></span>
        </Link>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-9">
          <h1 className="text-3xl font-black tracking-tight">{isLogin ? "Welcome back" : "Create account"}</h1>
          <p className="mt-2 text-sm text-gray-400">
            {isLogin ? "Log in to manage your membership." : "Join GYMFLOW and start training today."}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {!isLogin && <Field icon={User} name="name" placeholder="Full name" value={form.name} onChange={set} required />}
            <Field icon={Mail} name="email" type="email" placeholder="you@example.com" value={form.email} onChange={set} required />
            {!isLogin && <Field icon={Phone} name="phone" placeholder="Phone (optional)" value={form.phone} onChange={set} />}
            <Field icon={Lock} name="password" type="password" placeholder="Password" value={form.password} onChange={set} required minLength={6} />

            {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-6 py-4 text-sm font-bold text-black transition hover:bg-lime-300 disabled:opacity-60">
              {loading ? "Please wait..." : isLogin ? "Log In" : "Sign Up"} <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-400">
            {isLogin ? "New here? " : "Already have an account? "}
            <Link to={isLogin ? "/register" : "/login"} className="font-semibold text-lime-400 hover:underline">
              {isLogin ? "Sign up" : "Log in"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default AuthForm;
