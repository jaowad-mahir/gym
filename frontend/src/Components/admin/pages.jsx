import { MailOpen } from "lucide-react";
import ResourcePage from "./ResourcePage";
import { api } from "../../lib/api";

const Badge = ({ v }) => {
  const good = ["active", "paid", "admin"].includes(v);
  const warn = ["pending", "expired", "member"].includes(v);
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${good ? "bg-lime-400/15 text-lime-400" : warn ? "bg-yellow-400/15 text-yellow-300" : "bg-red-500/15 text-red-300"}`}>{v}</span>;
};
const date = (v) => String(v).slice(0, 10);
const statusOpts = (...s) => s.map((x) => ({ value: x, label: x[0].toUpperCase() + x.slice(1) }));

export const UsersPage = () => (
  <ResourcePage title="Users" endpoint="/admin/users" defaults={{ role: "member", status: "active" }}
    columns={[
      { key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" },
      { key: "plan", label: "Plan" },
      { key: "role", label: "Role", render: (r) => <Badge v={r.role} /> },
      { key: "status", label: "Status", render: (r) => <Badge v={r.status} /> },
      { key: "created_at", label: "Joined", render: (r) => date(r.created_at) },
    ]}
    fields={[
      { name: "name", label: "Full Name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "phone", label: "Phone" },
      { name: "password", label: "Password (leave empty to keep)", type: "password", required: true },
      { name: "role", label: "Role", type: "select", options: statusOpts("member", "admin"), required: true },
      { name: "status", label: "Status", type: "select", options: statusOpts("active", "inactive"), hideOnAdd: true },
    ]} />
);

export const PlansPage = () => (
  <ResourcePage title="Plans" endpoint="/admin/plans" defaults={{ duration_days: 30, featured: 0 }}
    columns={[
      { key: "name", label: "Name" }, { key: "subtitle", label: "Subtitle" },
      { key: "price", label: "Price", render: (r) => `৳${Number(r.price).toLocaleString()}` },
      { key: "duration_days", label: "Days" },
      { key: "featured", label: "Featured", render: (r) => (r.featured ? "★" : "—") },
    ]}
    fields={[
      { name: "name", label: "Plan Name", required: true },
      { name: "subtitle", label: "Subtitle" },
      { name: "price", label: "Price (৳)", type: "number", required: true },
      { name: "duration_days", label: "Duration (days)", type: "number", required: true },
      { name: "features", label: "Features (separate with | )", type: "textarea", placeholder: "Gym access|Locker access" },
      { name: "featured", label: "Featured plan", type: "checkbox" },
    ]} />
);

export const TrainersPage = () => (
  <ResourcePage title="Trainers" endpoint="/admin/trainers" defaults={{ status: "active" }}
    columns={[
      { key: "name", label: "Name" }, { key: "specialty", label: "Specialty" },
      { key: "phone", label: "Phone" }, { key: "email", label: "Email" },
      { key: "status", label: "Status", render: (r) => <Badge v={r.status} /> },
    ]}
    fields={[
      { name: "name", label: "Name", required: true }, { name: "specialty", label: "Specialty" },
      { name: "phone", label: "Phone" }, { name: "email", label: "Email", type: "email" },
      { name: "status", label: "Status", type: "select", options: statusOpts("active", "inactive") },
    ]} />
);

export const MembershipsPage = () => (
  <ResourcePage title="Memberships" endpoint="/admin/memberships"
    lookups={{
      user_id: { endpoint: "/admin/users", label: (o) => `${o.name} (${o.email})` },
      plan_id: { endpoint: "/admin/plans", label: (o) => `${o.name} - ৳${o.price}` },
      trainer_id: { endpoint: "/admin/trainers", label: (o) => o.name },
    }}
    columns={[
      { key: "user_name", label: "Member" }, { key: "plan_name", label: "Plan" }, { key: "trainer_name", label: "Trainer" },
      { key: "start_date", label: "Start", render: (r) => date(r.start_date) },
      { key: "end_date", label: "End", render: (r) => date(r.end_date) },
      { key: "status", label: "Status", render: (r) => <Badge v={r.status} /> },
    ]}
    fields={[
      { name: "user_id", label: "Member", type: "select", required: true, hideOnEdit: true },
      { name: "plan_id", label: "Plan", type: "select", required: true, hideOnEdit: true },
      { name: "trainer_id", label: "Trainer", type: "select", optional: true },
      { name: "status", label: "Status", type: "select", options: statusOpts("active", "expired", "cancelled"), hideOnAdd: true },
    ]} />
);

export const PaymentsPage = () => (
  <ResourcePage title="Payments" endpoint="/admin/payments" defaults={{ method: "cash", status: "paid" }}
    lookups={{ user_id: { endpoint: "/admin/users", label: (o) => `${o.name} (${o.email})` } }}
    columns={[
      { key: "user_name", label: "Member" },
      { key: "amount", label: "Amount", render: (r) => `৳${Number(r.amount).toLocaleString()}` },
      { key: "method", label: "Method", render: (r) => <span className="capitalize">{r.method}</span> },
      { key: "status", label: "Status", render: (r) => <Badge v={r.status} /> },
      { key: "created_at", label: "Date", render: (r) => date(r.created_at) },
    ]}
    fields={[
      { name: "user_id", label: "Member", type: "select", required: true, hideOnEdit: true },
      { name: "amount", label: "Amount (৳)", type: "number", required: true, hideOnEdit: true },
      { name: "method", label: "Method", type: "select", options: statusOpts("cash", "card", "bkash", "nagad", "bank"), hideOnEdit: true },
      { name: "status", label: "Status", type: "select", options: statusOpts("paid", "pending", "failed") },
    ]} />
);

export const MessagesPage = () => (
  <ResourcePage title="Messages" endpoint="/admin/messages" canAdd={false} canEdit={false}
    columns={[
      { key: "name", label: "From", render: (r) => <span className={r.is_read ? "" : "font-bold text-lime-400"}>{r.name}</span> },
      { key: "email", label: "Email" }, { key: "subject", label: "Subject" },
      { key: "message", label: "Message", render: (r) => <span className="line-clamp-2 max-w-xs">{r.message}</span> },
      { key: "created_at", label: "Date", render: (r) => date(r.created_at) },
    ]}
    extraActions={(r, reload) =>
      !r.is_read && (
        <button title="Mark as read" onClick={() => api(`/admin/messages/${r.id}/read`, { method: "PUT" }).then(reload)} className="mr-2 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-lime-400">
          <MailOpen size={16} />
        </button>
      )
    } />
);
