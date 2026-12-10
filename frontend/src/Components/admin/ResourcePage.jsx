import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Search } from "lucide-react";
import { api } from "../../lib/api";

const inp = "w-full rounded-xl border border-white/10 bg-[#10110f] px-4 py-3 text-sm text-white outline-none focus:border-lime-400";

/**
 * Generic CRUD page.
 * props: title, endpoint ("/admin/users"), columns [{key,label,render?}],
 * fields [{name,label,type,options?,required?,placeholder?}], canAdd, canEdit, canDelete,
 * lookups: { fieldName: { endpoint, label } }  -> select options loaded from API
 * extraActions: (row, reload) => JSX
 */
const ResourcePage = ({ title, endpoint, columns, fields = [], canAdd = true, canEdit = true, canDelete = true, lookups = {}, extraActions, defaults = {} }) => {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(null); // null | {mode, data}
  const [lookupData, setLookupData] = useState({});
  const [err, setErr] = useState("");

  const load = () => api(endpoint).then(setRows).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    Object.entries(lookups).forEach(([name, l]) =>
      api(l.endpoint).then((d) => setLookupData((p) => ({ ...p, [name]: d }))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  const filtered = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));

  const save = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const { mode, data } = modal;
      if (mode === "add") await api(endpoint, { method: "POST", body: data });
      else await api(`${endpoint}/${data.id}`, { method: "PUT", body: data });
      setModal(null);
      load();
    } catch (er) { setErr(er.message); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this record?")) return;
    try { await api(`${endpoint}/${id}`, { method: "DELETE" }); load(); } catch (er) { setErr(er.message); }
  };

  const setField = (name, value) => setModal((m) => ({ ...m, data: { ...m.data, [name]: value } }));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">{title}</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-9 pr-4 text-sm outline-none focus:border-lime-400" />
          </div>
          {canAdd && (
            <button onClick={() => setModal({ mode: "add", data: { ...defaults } })} className="flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-lime-300">
              <Plus size={17} /> Add New
            </button>
          )}
        </div>
      </div>

      {err && !modal && <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{err}</p>}

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.02]">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wide text-gray-400">
            <tr>{columns.map((c) => <th key={c.key} className="whitespace-nowrap p-4">{c.label}</th>)}<th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                {columns.map((c) => <td key={c.key} className="p-4">{c.render ? c.render(r) : String(r[c.key] ?? "—")}</td>)}
                <td className="whitespace-nowrap p-4 text-right">
                  {extraActions?.(r, load)}
                  {canEdit && <button onClick={() => setModal({ mode: "edit", data: { ...r } })} className="mr-2 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-lime-400"><Pencil size={16} /></button>}
                  {canDelete && <button onClick={() => remove(r.id)} className="rounded-lg p-2 text-gray-400 hover:bg-red-500/10 hover:text-red-400"><Trash2 size={16} /></button>}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={columns.length + 1} className="p-6 text-center text-gray-500">No records found.</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-white/10 bg-[#161714] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{modal.mode === "add" ? "Add" : "Edit"} {title}</h2>
              <button type="button" onClick={() => setModal(null)}><X size={20} /></button>
            </div>
            {fields.filter((f) => !(f.hideOnEdit && modal.mode === "edit") && !(f.hideOnAdd && modal.mode === "add")).map((f) => (
              <div key={f.name}>
                <label className="mb-1.5 block text-sm text-gray-300">{f.label}</label>
                {f.type === "select" ? (
                  <select className={inp} required={f.required} value={modal.data[f.name] ?? ""} onChange={(e) => setField(f.name, e.target.value)}>
                    <option value="">{f.optional ? "— None —" : "Select..."}</option>
                    {(f.options || (lookupData[f.name] || []).map((o) => ({ value: o.id, label: lookups[f.name].label(o) }))).map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea rows={4} className={inp} placeholder={f.placeholder} required={f.required} value={modal.data[f.name] ?? ""} onChange={(e) => setField(f.name, e.target.value)} />
                ) : f.type === "checkbox" ? (
                  <input type="checkbox" className="h-5 w-5 accent-lime-400" checked={!!modal.data[f.name]} onChange={(e) => setField(f.name, e.target.checked ? 1 : 0)} />
                ) : (
                  <input type={f.type || "text"} className={inp} placeholder={f.placeholder} required={f.required && !(f.name === "password" && modal.mode === "edit")} value={modal.data[f.name] ?? ""} onChange={(e) => setField(f.name, e.target.value)} />
                )}
              </div>
            ))}
            {err && <p className="text-sm text-red-300">{err}</p>}
            <button className="w-full rounded-xl bg-lime-400 py-3 text-sm font-bold text-black hover:bg-lime-300">Save</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ResourcePage;
