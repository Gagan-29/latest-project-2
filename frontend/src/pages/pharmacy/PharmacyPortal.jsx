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

export default function PharmacyPortal() {
    const { auth } = useAuth();

    // States
    const [patientId, setPatientId] = useState("");
    const [prescriptions, setPrescriptions] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Selected Profile state
    const [selectedPrescription, setSelectedPrescription] = useState(null);

    // Billing state
    const [billingItems, setBillingItems] = useState([]); // { name, qty, price, available }
    const [total, setTotal] = useState(0);

    // Search state
    const [medicineSearch, setMedicineSearch] = useState("");
    const [inventoryResults, setInventoryResults] = useState([]);
    const [showInventory, setShowInventory] = useState(false);

    // Add Medicine State
    const [newMedName, setNewMedName] = useState("");
    const [newMedStock, setNewMedStock] = useState("");
    const [newMedPrice, setNewMedPrice] = useState("");

    // Patient Search State
    const [patientQuery, setPatientQuery] = useState("");
    const [patientSuggestions, setPatientSuggestions] = useState([]);
    const [showPatientSuggestions, setShowPatientSuggestions] = useState(false);

    // Auto-fetch patient suggestions
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (!patientQuery.trim()) {
                setPatientSuggestions([]);
                // Do not hide immediately if user just cleared, maybe? 
                // actually if empty query, hide suggestions
                setShowPatientSuggestions(false);
                return;
            }
            try {
                const res = await api.get(`/pharmacy/patients/search?q=${encodeURIComponent(patientQuery)}`);
                setPatientSuggestions(res.data);
                setShowPatientSuggestions(true);
            } catch (err) {
                console.error(err);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [patientQuery]);

    // Auto-fetch inventory items when searching
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (!medicineSearch.trim()) {
                setInventoryResults([]);
                return;
            }
            try {
                const res = await api.get(`/pharmacy/inventory?q=${encodeURIComponent(medicineSearch)}`);
                setInventoryResults(res.data);
                setShowInventory(true);
            } catch (err) {
                console.error(err);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [medicineSearch]);

    const formatTiming = (timing) => {
        if (!timing) return "";
        let parts = [];
        if (timing.morning?.enabled) parts.push(`Morning (${timing.morning.beforeFood ? 'BF' : 'AF'})`);
        if (timing.afternoon?.enabled) parts.push(`Afternoon (${timing.afternoon.beforeFood ? 'BF' : 'AF'})`);
        if (timing.night?.enabled) parts.push(`Night (${timing.night.beforeFood ? 'BF' : 'AF'})`);
        return parts.length > 0 ? parts.join(", ") : "";
    };

    const searchPatient = async (e, overrideId) => {
        if (e) e.preventDefault();
        const idToSearch = overrideId || patientId;

        if (!idToSearch || !idToSearch.trim()) return;

        // Ensure state is synced if we used an override (e.g. from suggestion click)
        if (idToSearch !== patientId) setPatientId(idToSearch);

        setLoading(true);
        setError("");
        setPrescriptions([]);
        setSelectedPrescription(null);
        setBillingItems([]);

        try {
            const res = await api.get(`/pharmacy/prescriptions?patientId=${idToSearch}`);
            setPrescriptions(res.data);
            if (res.data.length === 0) setError("No prescriptions found regarding this ID.");
        } catch (err) {
            setError(err?.response?.data?.message || "Search failed");
        } finally {
            setLoading(false);
        }
    };

    const selectPrescription = (p) => {
        setSelectedPrescription(p);
        // Initialize billing items from prescription items
        // We assume initially qty = durationDays (default)
        const items = p.items.map(it => ({
            name: it.name,
            qty: it.durationDays || 1,
            price: 0, // Will be fetched/updated later or handled dynamically?
            // Ideally we should check availability now, but user requirement says
            // "One by one medicine is searched... search bar... + button ... considered for billing"
            // So maybe we start empty? Or start with prescription items?
            // User said: "prescription of patient if displayed there and then one by one medicine is searched... if there then + button"
            // This implies manual addition. So let's start with empty billingItems and let user add them from search.
            // BUT typically you want to load the prescription items automatically.
            // Let's load prescription items into a "Prescribed List" and let user click "Add" to billing.
        }));

        // Actually, let's keep a "Cart" (billingItems).
        setBillingItems([]);
    };

    const addNewMedicine = async () => {
        if (!newMedName || !newMedStock || !newMedPrice) {
            alert("Please fill all fields");
            return;
        }
        try {
            await api.post("/pharmacy/inventory", {
                name: newMedName,
                stock: Number(newMedStock),
                price: Number(newMedPrice)
            });
            alert("Added " + newMedName);
            setNewMedName("");
            setNewMedStock("");
            setNewMedPrice("");
            setMedicineSearch(newMedName);
        } catch (err) {
            console.error(err);
            alert("Failed to add medicine");
        }
    };

    const addToBill = (inventoryItem) => {
        // Check if already in bill
        const existing = billingItems.find(x => x.name === inventoryItem.name);
        if (existing) {
            // Increment
            updateBillItem(inventoryItem.name, existing.qty + 1);
        } else {
            // Add new
            setBillingItems(prev => [...prev, {
                name: inventoryItem.name,
                qty: 1, // Default 1 unit
                price: inventoryItem.price,
                available: inventoryItem.stock > 0
            }]);
        }
        setMedicineSearch(""); // Clear search
        setShowInventory(false);
    };

    const updateBillItem = (name, newQty) => {
        if (newQty < 1) {
            // Remove
            setBillingItems(prev => prev.filter(x => x.name !== name));
            return;
        }
        setBillingItems(prev => prev.map(x => x.name === name ? { ...x, qty: newQty } : x));
    };

    const calculateTotal = () => {
        return billingItems.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);
    };

    const processPayment = async () => {
        if (!selectedPrescription) return;
        try {
            const amount = calculateTotal();
            await api.post(`/pharmacy/prescriptions/${selectedPrescription._id}/pay`, { amount });
            alert("Payment Successful!");

            // Update local state to reflect payment without clearing billing items
            const updated = { ...selectedPrescription, paymentStatus: 'paid' };
            setSelectedPrescription(updated);
            setPrescriptions(prev => prev.map(p => p._id === updated._id ? updated : p));

        } catch (err) {
            alert("Payment failed");
        }
    };

    const dispense = async () => {
        if (!selectedPrescription) return;
        try {
            await api.post(`/pharmacy/prescriptions/${selectedPrescription._id}/dispense`, {
                items: billingItems.map(i => ({ name: i.name, qty: i.qty }))
            });
            alert("Medicines Dispensed. Stock updated.");
            searchPatient({ preventDefault: () => { } });
        } catch (err) {
            console.error(err);
            alert(err?.response?.data?.message || "Dispense failed");
        }
    };

    if (!auth) return <div className="min-h-screen bg-black p-6 text-white">Login required</div>;
    if (auth.role !== "pharmacy" && auth.role !== "admin") return <div className="min-h-screen bg-black p-6 text-white">Access Denied</div>;

    return (
        <div className="h-screen bg-black bg-cover bg-center bg-fixed overflow-hidden flex flex-col">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-4 h-full">
                <div className="flex items-center justify-between shrink-0">
                    <div>
                        <h1 className="text-xl font-bold text-white">Pharmacy Portal</h1>
                        <p className="text-xs text-slate-400">Prescription fulfillment & billing</p>
                    </div>
                    <a className="text-xs text-amber-400 hover:text-amber-300" href="/">← Dashboard</a>
                </div>

                <div className="grid flex-1 gap-4 lg:grid-cols-2 min-h-0">
                    {/* Left Panel: Patient Search & Prescriptions */}
                    <div className="flex flex-col gap-2 overflow-hidden">
                        <Section title="Search Patient">
                            <div className="relative">
                                <form onSubmit={(e) => searchPatient(e, patientId || patientQuery)} className="flex gap-2">
                                    <div className="flex-1 relative z-50">
                                        <input
                                            className="w-full rounded border border-white/10 bg-black/50 px-2 py-1 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                                            placeholder="Enter Name or PID"
                                            value={patientQuery}
                                            onChange={e => {
                                                setPatientQuery(e.target.value);
                                                if (!e.target.value) setPatientId("");
                                            }}
                                            onFocus={() => {
                                                if (patientQuery) setShowPatientSuggestions(true);
                                            }}
                                            onBlur={() => setTimeout(() => setShowPatientSuggestions(false), 200)}
                                            autoComplete="off"
                                        />
                                        {showPatientSuggestions && patientSuggestions.length > 0 && (
                                            <div className="absolute z-50 top-full left-0 mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-white/10 bg-black/95 backdrop-blur-xl shadow-2xl text-xs ring-1 ring-white/10">
                                                {patientSuggestions.map(p => (
                                                    <div
                                                        key={p._id}
                                                        className="cursor-pointer border-b border-white/5 p-2.5 transition-colors hover:bg-amber-500/20 first:rounded-t-lg last:rounded-b-lg last:border-0"
                                                        onMouseDown={(e) => {
                                                            e.preventDefault(); // Prevent input blur
                                                            setPatientId(p.patientId);
                                                            setPatientQuery(`${p.name} (${p.patientId})`);
                                                            setShowPatientSuggestions(false);
                                                            // Trigger search immediately
                                                            searchPatient(null, p.patientId);
                                                        }}
                                                    >
                                                        <div className="font-semibold text-slate-100">{p.name}</div>
                                                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                            ID: <span className="text-amber-400">{p.patientId}</span> • {p.age}y • {p.gender}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="rounded bg-amber-600 px-4 py-1 text-xs font-semibold text-black hover:bg-amber-500 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? "..." : "Search"}
                                    </button>
                                </form>
                            </div>
                            {error && <p className="mt-2 text-xs text-red-400 flex items-center gap-1 bg-red-900/20 p-2 rounded border border-red-900/30">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                {error}
                            </p>}
                        </Section>

                        {prescriptions.length > 0 ? (
                            <div className="flex-1 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-3 shadow-sm">
                                <h3 className="mb-2 text-sm font-semibold sticky top-0 bg-black/90 text-slate-200 p-1 backdrop-blur-md">Prescriptions</h3>
                                <div className="space-y-2">
                                    {prescriptions.map(p => (
                                        <div
                                            key={p._id}
                                            onClick={() => selectPrescription(p)}
                                            className={`cursor-pointer rounded border p-2 transition-all ${selectedPrescription?._id === p._id ? 'border-amber-500 bg-amber-500/20 ring-1 ring-amber-500' : 'border-white/10 bg-white/5 hover:border-amber-500/50'}`}
                                        >
                                            <div className="flex justify-between">
                                                <span className="font-semibold text-xs text-slate-200">Dr. {p.doctorId?.name}</span>
                                                <span className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                                                <span className={`rounded-full px-1.5 py-0.5 ${p.paymentStatus === 'paid' ? 'bg-green-900/30 text-green-400' : 'bg-amber-900/30 text-amber-400'}`}>
                                                    {p.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                                                </span>
                                                {p.status === 'dispensed' && <span className="rounded-full bg-blue-900/30 px-1.5 py-0.5 text-blue-400">Dispensed</span>}
                                            </div>
                                            <div className="mt-1 text-xs font-medium text-slate-300">Items:</div>
                                            <ul className="ml-2 mt-2 space-y-2 text-[10px] text-slate-500">
                                                {p.items.map(it => (
                                                    <li key={it.name} className="flex flex-col border-l-2 border-white/10 pl-2">
                                                        <div className="flex justify-between">
                                                            <span className="font-semibold text-slate-300">{it.name} <span className="font-normal text-slate-500">({it.dosage})</span></span>
                                                            <span className="text-amber-500/80">{it.durationDays} Days</span>
                                                        </div>
                                                        <div className="text-[9px] text-slate-400">
                                                            {formatTiming(it.timing)}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 rounded-xl border border-dashed border-white/20 bg-black/20 p-4 text-center text-xs text-slate-500 flex items-center justify-center">
                                Enter Patient ID to see prescriptions
                            </div>
                        )}
                    </div>

                    {/* Right Panel: Billing & Inventory */}
                    <div className="flex flex-col gap-2 overflow-hidden">
                        <div className="flex-1 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-3 shadow-sm flex flex-col">
                            <h2 className="text-sm font-semibold mb-2 shrink-0 text-slate-200">Inventory & Billing</h2>

                            <div className="shrink-0 mb-3">
                                <div className="flex gap-2 mb-2">
                                    <div className="relative flex-1">
                                        <input
                                            className="w-full rounded border border-white/10 bg-black/50 px-2 py-1 text-xs text-slate-200"
                                            placeholder="Search medicine..."
                                            value={medicineSearch}
                                            onChange={e => setMedicineSearch(e.target.value)}
                                        />
                                        {showInventory && inventoryResults.length > 0 && (
                                            <div className="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto rounded border border-white/10 bg-black shadow-xl text-xs">
                                                {inventoryResults.map(inv => (
                                                    <div key={inv._id} className="flex items-center justify-between border-b border-white/10 p-2 last:border-0 hover:bg-white/5">
                                                        <div>
                                                            <div className="font-medium text-slate-200">{inv.name}</div>
                                                            <div className="text-[10px] text-slate-500">Stock: {inv.stock} · ₹{inv.price}</div>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            <button
                                                                onClick={() => {
                                                                    if (!selectedPrescription) {
                                                                        alert("Please select a prescription first.");
                                                                        return;
                                                                    }
                                                                    addToBill(inv);
                                                                }}
                                                                className="rounded bg-amber-900/30 p-1 text-amber-400 hover:bg-amber-900/50"
                                                            >
                                                                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                                            </button>
                                                            <button
                                                                onClick={async (e) => {
                                                                    e.stopPropagation();
                                                                    if (!window.confirm("Delete?")) return;
                                                                    try {
                                                                        await api.delete(`/pharmacy/inventory/${inv._id}`);
                                                                        setInventoryResults(prev => prev.filter(x => x._id !== inv._id));
                                                                    } catch (err) { }
                                                                }}
                                                                className="rounded bg-red-900/30 p-1 text-red-400 hover:bg-red-900/50"
                                                            >
                                                                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="rounded border border-white/10 bg-black/40 p-2 text-xs">
                                    <div className="flex gap-1">
                                        <input
                                            className="flex-[2] rounded border border-white/10 bg-black/50 px-2 py-0.5 text-slate-200"
                                            placeholder="Name"
                                            value={newMedName}
                                            onChange={e => setNewMedName(e.target.value)}
                                        />
                                        <input
                                            className="flex-1 rounded border border-white/10 bg-black/50 px-2 py-0.5 text-slate-200"
                                            placeholder="Qty"
                                            type="number"
                                            value={newMedStock}
                                            onChange={e => setNewMedStock(e.target.value)}
                                        />
                                        <input
                                            className="flex-1 rounded border border-white/10 bg-black/50 px-2 py-0.5 text-slate-200"
                                            placeholder="₹"
                                            type="number"
                                            value={newMedPrice}
                                            onChange={e => setNewMedPrice(e.target.value)}
                                        />
                                        <button
                                            onClick={addNewMedicine}
                                            className="rounded bg-emerald-600 px-2 py-0.5 font-semibold text-black hover:bg-emerald-500"
                                        >
                                            Add
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                                <h3 className="mb-1 text-xs font-semibold shrink-0 text-slate-300">Current Bill {selectedPrescription ? `(Dr. ${selectedPrescription.doctorId.name})` : ""}</h3>
                                <div className="flex-1 overflow-y-auto rounded border border-white/10 bg-black/40 p-2">
                                    {billingItems.length === 0 ? (
                                        <p className="text-center text-xs text-slate-500 mt-4">Cart is empty.</p>
                                    ) : (
                                        <div className="space-y-1">
                                            {billingItems.map(item => (
                                                <div key={item.name} className="flex items-center justify-between rounded bg-white/5 p-1 shadow-sm text-xs border border-white/5">
                                                    <div className="font-medium text-slate-200">{item.name}</div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center gap-1 rounded bg-black/50 px-1 border border-white/10">
                                                            <button className="px-1 text-slate-400 hover:text-red-400" onClick={() => updateBillItem(item.name, item.qty - 1)}>-</button>
                                                            <span className="font-mono w-3 text-center text-slate-200">{item.qty}</span>
                                                            <button className="px-1 text-slate-400 hover:text-green-400" onClick={() => updateBillItem(item.name, item.qty + 1)}>+</button>
                                                        </div>
                                                        <div className="w-12 text-right font-bold text-amber-400">₹{item.price * item.qty}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="mt-2 flex justify-between border-t border-white/10 pt-2 font-bold text-sm shrink-0">
                                    <span className="text-slate-200">Total</span>
                                    <span className="text-amber-400">₹{calculateTotal()}</span>
                                </div>
                            </div>

                            <div className="mt-3 flex gap-2 shrink-0">
                                {selectedPrescription && selectedPrescription.paymentStatus !== 'paid' && (
                                    <button
                                        onClick={processPayment}
                                        disabled={billingItems.length === 0}
                                        className="flex-1 rounded bg-green-600 py-2 text-xs font-bold text-black hover:bg-green-500 disabled:opacity-50"
                                    >
                                        Pay
                                    </button>
                                )}
                                {selectedPrescription?.paymentStatus === 'paid' && (
                                    <div className="flex-1 rounded bg-green-900/20 py-2 text-center text-xs font-bold text-green-400 border border-green-900/50">
                                        PAID
                                    </div>
                                )}

                                {selectedPrescription?.paymentStatus === 'paid' && selectedPrescription?.status !== 'dispensed' && (
                                    <button
                                        onClick={dispense}
                                        className="flex-1 rounded bg-blue-600 py-2 text-xs font-bold text-black hover:bg-blue-500"
                                    >
                                        Dispense
                                    </button>
                                )}
                                {selectedPrescription?.status === 'dispensed' && (
                                    <div className="flex-1 rounded bg-blue-900/20 py-2 text-center text-xs font-bold text-blue-400 border border-blue-900/50">
                                        DISPENSED
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
