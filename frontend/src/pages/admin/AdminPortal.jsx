import { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";

export default function AdminPortal() {
  const { auth } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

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

        <div className="rounded-2xl border border-white/10 bg-black/40 p-6 shadow-sm backdrop-blur-md">
          <h2 className="text-lg font-semibold text-slate-100">Users</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">Email</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Profile</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-2">{u.email}</td>
                    <td className="py-2">{u.role}</td>
                    <td className="py-2 font-mono text-xs">{u.profileRef || "-"}</td>
                    <td className="py-2 text-right">
                      {u.role !== "admin" && (
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="rounded bg-red-900/30 px-3 py-1 text-xs font-semibold text-red-400 hover:bg-red-900/50"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!users.length ? (
                  <tr>
                    <td className="py-3 text-slate-500" colSpan={4}>
                      No users found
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


