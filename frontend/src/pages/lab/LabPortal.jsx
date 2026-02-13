import { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-black/40 p-6 shadow-sm backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function LabPortal() {
  const { auth } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  const [reportLabRequestId, setReportLabRequestId] = useState("");
  const [reportPatientId, setReportPatientId] = useState("");
  const [reportDoctorId, setReportDoctorId] = useState("");
  const [reportUrl, setReportUrl] = useState("https://example.com/report.pdf");
  const [reportMime, setReportMime] = useState("application/pdf");
  const [file, setFile] = useState(null);

  const load = async () => {
    const res = await api.get("/labs/requests");
    setRequests(res.data);
  };

  useEffect(() => {
    if (!auth) return;
    load().catch(() => { });
  }, [auth]);

  if (!auth) return <div className="min-h-screen bg-black p-6 text-white">Login required</div>;
  if (auth.role !== "lab")
    return (
      <div className="min-h-screen bg-black p-6 text-white">
        Lab-only. Your role is <b>{auth.role}</b>.
      </div>
    );

  const updateStatus = async (id, status) => {
    setError("");
    try {
      await api.patch(`/labs/requests/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update");
    }
  };

  const uploadReport = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const form = new FormData();
      form.append("labRequestId", reportLabRequestId);
      form.append("patientId", reportPatientId);
      if (reportDoctorId) form.append("doctorId", reportDoctorId);
      if (file) {
        form.append("file", file);
      } else if (reportUrl) {
        form.append("fileUrl", reportUrl);
        form.append("mime", reportMime);
      } else {
        throw new Error("Please select a file or provide URL");
      }
      await api.post("/labs/reports", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      // Auto-complete the request
      if (reportLabRequestId) {
        await api.patch(`/labs/requests/${reportLabRequestId}/status`, { status: "completed" });
      }
      setFile(null); // Reset file input
      alert("Report uploaded and request marked completed!");
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to upload report");
    }
  };

  return (
    <div className="min-h-screen bg-black bg-cover bg-center bg-fixed">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Lab Portal</h1>
          </div>
          <a className="text-sm text-amber-400 hover:text-amber-300" href="/">
            ← Dashboard
          </a>
        </div>

        {error ? (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        <Section title="Incoming lab requests">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">Patient</th>
                  <th className="py-2">Doctor</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Tests</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {requests.map((r) => (
                  <tr key={r._id}>
                    <td className="py-2">
                      {r.patientId?.demographics?.name || "Patient"}{" "}
                      <span className="text-xs text-slate-500">{r.patientId?._id || ""}</span>
                    </td>
                    <td className="py-2">
                      {r.doctorId?.name || "Doctor"}{" "}
                      <span className="text-xs text-slate-500">{r.doctorId?.department || ""}</span>
                    </td>
                    <td className="py-2">{r.status}</td>
                    <td className="py-2">
                      {(r.tests || []).map((t) => t.name).filter(Boolean).join(", ") || "-"}
                    </td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-2">
                        {r.status !== "completed" ? (
                          <>
                            <button
                              onClick={() => updateStatus(r._id, "in_progress")}
                              className="rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-black hover:bg-amber-500"
                            >
                              In progress
                            </button>
                            <button
                              onClick={() => updateStatus(r._id, "uploaded")}
                              className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-black hover:bg-emerald-500"
                            >
                              Uploaded
                            </button>
                            <button
                              onClick={() => updateStatus(r._id, "completed")}
                              className="rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500"
                            >
                              Complete
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-green-400 font-semibold border border-green-900/50 bg-green-900/20 px-2 py-1 rounded">
                              Report Ready
                            </span>
                            {r.report && (
                              <a
                                href={r.report.fileUrl?.startsWith("http") ? r.report.fileUrl : `http://localhost:4000${r.report.fileUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/20 border border-white/20"
                              >
                                View Report
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!requests.length ? (
                  <tr>
                    <td className="py-3 text-slate-500" colSpan={5}>
                      No lab requests yet
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Upload lab report">
          <form onSubmit={uploadReport} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">Pick request (fills IDs)</label>
                <select
                  className="rounded-lg border border-slate-700 bg-black/50 px-3 py-2 text-slate-200"
                  onChange={(e) => {
                    const req = requests.find((r) => r._id === e.target.value);
                    if (req) {
                      setReportLabRequestId(req._id);
                      setReportPatientId(req.patientId?._id || "");
                      setReportDoctorId(req.doctorId?._id || "");
                    }
                  }}
                  defaultValue=""
                >
                  <option value="" className="bg-black text-slate-200">Select request</option>
                  {requests.map((r) => (
                    <option key={r._id} value={r._id} className="bg-black text-slate-200">
                      {r.patientId?.demographics?.name || "Patient"} —{" "}
                      {r.doctorId?.name || "Doctor"} ({r.status})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">Lab request ID</label>
                <input
                  className="rounded-lg border border-slate-700 bg-black/50 px-3 py-2 font-mono text-xs text-slate-200"
                  value={reportLabRequestId}
                  onChange={(e) => setReportLabRequestId(e.target.value)}
                  placeholder="Paste LabRequest _id"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">Patient profile ID</label>
                <input
                  className="rounded-lg border border-slate-700 bg-black/50 px-3 py-2 font-mono text-xs text-slate-200"
                  value={reportPatientId}
                  onChange={(e) => setReportPatientId(e.target.value)}
                  placeholder="Paste Patient _id"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">Doctor profile ID (optional)</label>
                <input
                  className="rounded-lg border border-slate-700 bg-black/50 px-3 py-2 font-mono text-xs text-slate-200"
                  value={reportDoctorId}
                  onChange={(e) => setReportDoctorId(e.target.value)}
                  placeholder="Paste Doctor _id"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-300">MIME</label>
                <input
                  className="rounded-lg border border-slate-700 bg-black/50 px-3 py-2 text-slate-200"
                  value={reportMime}
                  onChange={(e) => setReportMime(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-300">Step 1: Choose File (PDF/Image)</label>
              <input
                type="file"
                accept="application/pdf,image/*"
                className="rounded-lg border border-slate-700 bg-black/50 px-3 py-2 text-slate-400"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <p className="text-xs text-slate-500">Uploaded locally to /uploads for demo.</p>
            </div>

            <button className="w-fit rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-600 transition-colors">
              Step 2: Upload Report & Mark Completed
            </button>
          </form>
        </Section>
      </div>
    </div>
  );
}


