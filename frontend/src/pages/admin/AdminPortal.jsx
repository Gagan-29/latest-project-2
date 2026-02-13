import { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";

export default function AdminPortal() {
  const { auth } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!auth) return;
    if (auth.role !== "admin") return;
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load users"));
  }, [auth]);

  if (!auth) return <div className="min-h-screen bg-black p-6 text-white">Login required</div>;
  if (auth.role !== "admin")
    return (
      <div className="min-h-screen bg-black p-6 text-white">
        Admin-only. Your role is <b>{auth.role}</b>.
      </div>
    );

  const deleteUser = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter((u) => u._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || "Delete failed");
    }
  };

  const tabs = [
    { id: "all", label: "All Users" },
    { id: "patient", label: "Patients" },
    { id: "doctor", label: "Doctors" },
    { id: "lab", label: "Lab" },
    { id: "pharmacy", label: "Pharmacy" },
    { id: "receptionist", label: "Receptionists" },
  ];

  const filteredUsers = users.filter((u) => {
    if (activeTab === "all") return true;
    return u.role === activeTab;
  });

  return (
    <div className="min-h-screen bg-black bg-cover bg-center bg-fixed">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
          <a className="text-sm text-amber-400 hover:text-amber-300" href="/">
            ← Dashboard
          </a>
        </div>

        {error ? (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${activeTab === tab.id
                ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/40 p-6 shadow-sm backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-100">
              {tabs.find((t) => t.id === activeTab)?.label}
            </h2>
            <span className="text-xs text-slate-500">
              {filteredUsers.length} {filteredUsers.length === 1 ? "user" : "users"}
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2 pl-2">Mobile</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Profile ID</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 font-medium text-slate-200">
                      {u.profileData?.demographics?.name || u.profileData?.name || u.username || u.email || "N/A"}
                    </td>
                    <td className="py-3 pl-2 text-slate-300">
                      {u.profileData?.demographics?.mobile || u.mobile || "-"}
                    </td>
                    <td className="py-3 text-slate-300">{u.email || "-"}</td>
                    <td className="py-3">
                      <span className="inline-flex items-center rounded-full bg-slate-800 px-2 py-1 text-xs font-medium text-slate-300 border border-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-xs opacity-50">{u.profileRef || "-"}</td>
                    <td className="py-3 text-right">
                      {u.role !== "admin" && (
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="rounded bg-red-900/20 px-3 py-1 text-xs font-semibold text-red-400 hover:bg-red-900/40 border border-red-900/30 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!filteredUsers.length ? (
                  <tr>
                    <td className="py-8 text-center text-slate-500" colSpan={6}>
                      No users found in this category
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


