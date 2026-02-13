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

export default function ReceptionPortal() {
  const { auth } = useAuth();

  // Data States
  const [admissions, setAdmissions] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);

  // New Admission Flow States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [selectedType, setSelectedType] = useState("general");
  const [selectedRoomNumber, setSelectedRoomNumber] = useState("");
  const [showVacantOnly, setShowVacantOnly] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [admitLoading, setAdmitLoading] = useState(false);

  useEffect(() => {
    if (!auth || auth.role !== "receptionist") return;
    refreshData();
  }, [auth]);

  // Effect for patient search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await api.get(`/reception/patients/search?q=${encodeURIComponent(searchQuery)}`);
        setSearchResults(res.data);
      } catch (err) {
        console.error(err);
      }
    }, 500); // 500ms debounce
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Effect to fetch rooms when type changes
  useEffect(() => {
    if (!selectedType) return;
    fetchRooms(selectedType);
  }, [selectedType]);

  const refreshData = async () => {
    try {
      const a = await api.get("/reception/admissions");
      setAdmissions(a.data);
      // Refresh rooms too if we are in booking mode
      if (selectedType) fetchRooms(selectedType);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRooms = async (type) => {
    try {
      const res = await api.get(`/reception/rooms?type=${type}`);
      setAvailableRooms(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createAdmission = async () => {
    if (!selectedPatient || !selectedRoomNumber) return;
    setError("");
    setAdmitLoading(true);
    try {
      await api.post("/reception/admissions", {
        patientId: selectedPatient._id,
        roomType: selectedType,
        roomNumber: selectedRoomNumber
      });
      // Reset flow
      setSelectedPatient(null);
      setSelectedRoomNumber("");
      setSearchQuery("");
      setSearchResults([]);
      await refreshData();
      alert("Patient admitted successfully!");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create admission");
    } finally {
      setAdmitLoading(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await api.post(`/reception/admissions/${id}/pay`);
      await refreshData();
    } catch (err) {
      alert("Payment failed");
    }
  };

  const discharge = async (id) => {
    if (!confirm("Confirm discharge?")) return;
    try {
      await api.post(`/reception/admissions/${id}/discharge`);
      await refreshData();
    } catch (err) {
      alert("Discharge failed");
    }
  };

  if (!auth) return <div className="min-h-screen bg-black text-white p-6">Login required</div>;
  if (auth.role !== "receptionist") return <div className="p-6 bg-black text-white">Reception only</div>;

  const displayedRooms = availableRooms.filter(r => !showVacantOnly || r.vacant > 0);

  return (
    <div className="min-h-screen bg-black">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Reception Portal</h1>
            <p className="text-sm text-slate-400">Room Booking & Management</p>
          </div>
          <a className="text-sm text-amber-400" href="/">← Dashboard</a>
        </div>

        {error ? (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        <Section title="New Admission">
          <div className="grid gap-8 lg:grid-cols-2">

            {/* Left: Patient Selection */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-slate-200 border-b border-white/10 pb-2">1. Select Patient</h3>

              {!selectedPatient ? (
                <div className="relative">
                  <label className="text-xs font-medium text-slate-400">Search by Name or Patient ID (PID-...)</label>
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-black/50 text-slate-200 px-3 py-2 text-sm"
                    placeholder="Type name or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchResults.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-white/10 bg-black shadow-lg">
                      {searchResults.map((p) => (
                        <button
                          key={p._id}
                          className="flex w-full flex-col gap-1 border-b border-white/10 px-4 py-3 text-left hover:bg-white/5 last:border-0"
                          onClick={() => {
                            setSelectedPatient(p);
                            setSearchQuery("");
                            setSearchResults([]);
                          }}
                        >
                          <span className="font-semibold text-slate-200">{p.demographics?.name}</span>
                          <span className="text-xs text-slate-400">
                            ID: {p.patientId || "N/A"} · {p.demographics?.mobile || "No Mobile"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchQuery && searchResults.length === 0 && (
                    <div className="mt-2 text-xs text-slate-500">No matching patients found.</div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-amber-300">{selectedPatient.demographics?.name}</p>
                      <p className="text-xs text-amber-400">ID: {selectedPatient.patientId}</p>
                      <p className="text-xs text-amber-500">
                        Age: {selectedPatient.demographics?.age} · {selectedPatient.demographics?.mobile || "-"}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedPatient(null)}
                      className="text-xs font-semibold text-amber-400 hover:text-amber-300 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Room Selection */}
            <div className={`flex flex-col gap-4 transition-opacity ${selectedPatient ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
              <h3 className="text-sm font-semibold text-slate-200 border-b border-white/10 pb-2">2. Select Room</h3>

              <div className="flex gap-4">
                <div className="w-1/2">
                  <label className="text-xs font-medium text-slate-400">Room Type</label>
                  <select
                    className="w-full rounded-lg border border-slate-700 bg-black/50 text-slate-200 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all placeholder-slate-400"
                    value={selectedType}
                    onChange={(e) => {
                      setSelectedType(e.target.value);
                      setSelectedRoomNumber("");
                    }}
                  >
                    <option className="bg-black text-slate-200" value="general">General Ward</option>
                    <option className="bg-black text-slate-200" value="twin">Twin Sharing</option>
                    <option className="bg-black text-slate-200" value="triple">Triple Sharing</option>
                    <option className="bg-black text-slate-200" value="single">Single Room</option>
                  </select>
                </div>
                <div className="flex w-1/2 items-end pb-2">
                  <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-slate-700 bg-black/50"
                      checked={showVacantOnly}
                      onChange={e => setShowVacantOnly(e.target.checked)}
                    />
                    Show vacant only
                  </label>
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {displayedRooms.map(room => {
                    const isFull = room.vacant === 0;
                    const isSelected = selectedRoomNumber === room.number;
                    return (
                      <button
                        key={room._id}
                        disabled={isFull}
                        onClick={() => setSelectedRoomNumber(room.number)}
                        className={`
                          flex flex-col rounded-md border p-2 text-left transition-all
                          ${isSelected
                            ? 'border-amber-500 bg-amber-500/20 ring-1 ring-amber-500'
                            : 'border-white/10 bg-white/5 hover:border-amber-500/50'}
                          ${isFull ? 'opacity-60 cursor-not-allowed bg-black/20' : ''}
                        `}
                      >
                        <span className="text-sm font-bold text-slate-200">Room {room.number}</span>
                        <div className="mt-1 flex items-center justify-between text-xs">
                          <span className={`${isFull ? 'text-red-400' : 'text-emerald-400'} font-medium`}>
                            {isFull ? 'Full' : `${room.vacant} Beds Free`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {displayedRooms.length === 0 && (
                    <div className="col-span-full py-4 text-center text-xs text-slate-400">
                      No rooms found matching criteria.
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-2">
                <button
                  onClick={createAdmission}
                  disabled={!selectedRoomNumber || admitLoading}
                  className="w-full rounded-lg bg-amber-500 px-4 py-3 font-bold text-black shadow-sm hover:bg-amber-600 disabled:opacity-50"
                >
                  {admitLoading ? "Processing..." : "Confirm Admission"}
                </button>
              </div>
            </div>

          </div>
        </Section>

        <Section title="Current Admissions">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="border-b border-white/10 bg-white/5 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Admitted On</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {admissions.map((a) => (
                  <tr key={a._id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-200">{a.patientId?.demographics?.name || "Unknown"}</div>
                      <div className="text-xs text-slate-500">{a.patientId?.patientId || "No ID"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-200">Room {a.roomNumber || "?"}</div>
                      <div className="text-xs text-slate-500 capitalize">{a.roomType} share</div>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {a.startDate ? new Date(a.startDate).toLocaleDateString() : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${a.status === 'admitted' ? 'bg-green-900/40 text-green-300' : 'bg-white/10 text-slate-300'
                        }`}>
                        {a.status}
                      </span>
                      {a.paymentStatus === 'paid' && (
                        <span className="ml-2 rounded-full bg-blue-900/40 px-2 py-1 text-xs font-semibold text-blue-300">Paid</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-300">
                      {a.totalAmount ? `₹${a.totalAmount.toLocaleString()}` : (a.status === 'admitted' ? 'Running' : '-')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {a.status !== 'discharged' && (
                          <button onClick={() => discharge(a._id)} className="rounded bg-slate-800 px-2 py-1 text-xs font-medium text-white hover:bg-slate-900">
                            Discharge
                          </button>
                        )}
                        {a.paymentStatus !== 'paid' && (
                          <button onClick={() => markPaid(a._id)} className="rounded bg-amber-500 px-2 py-1 text-xs font-medium text-black hover:bg-amber-600">
                            Pay
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {admissions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No active admissions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </div>
  );
}
