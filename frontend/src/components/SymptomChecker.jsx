import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import MedicalChatbot from "./MedicalChatbot";

export default function SymptomChecker() {
    const [symptoms, setSymptoms] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isChatOpen, setIsChatOpen] = useState(false);

    // Auto-booking states
    const [autoBooking, setAutoBooking] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [appointment, setAppointment] = useState(null);

    const handleCreateTriage = async (e) => {
        e.preventDefault();
        if (!symptoms.trim()) return;

        setLoading(true);
        setError("");
        setResult(null);
        setAppointment(null);
        setBookingError("");

        try {
            const res = await api.post("/triage", { symptoms });
            if (res.data.severity === "INVALID") {
                setError(res.data.reasoning || "Please enter valid medical symptoms.");
            } else {
                setResult(res.data);
            }
        } catch (err) {
            setError("Failed to analyze symptoms. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleAutoBook = async () => {
        if (!result) return;
        setAutoBooking(true);
        setBookingError("");
        try {
            const res = await api.post("/appointments/auto-book", {
                department: result.suggestedDepartment,
                symptoms: symptoms
            });
            setAppointment(res.data);
        } catch (err) {
            setBookingError(err?.response?.data?.message || "Failed to find an available slot.");
        } finally {
            setAutoBooking(false);
        }
    };

    const reset = () => {
        setResult(null);
        setSymptoms("");
        setAppointment(null);
        setBookingError("");
        setIsChatOpen(false);
    };

    return (
        <div className="rounded-2xl border border-white/10 bg-black/40 p-6 shadow-xl backdrop-blur-md transition-all hover:shadow-2xl h-full flex flex-col">
            <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-2xl">
                    🤖
                </div>
                <h2 className="text-xl font-bold text-slate-100">AI Symptom Check</h2>
            </div>

            {!result ? (
                <form onSubmit={handleCreateTriage} className="flex-1 flex flex-col gap-4">
                    <div className="flex-1">
                        <p className="text-sm text-slate-400 mb-2">
                            Describe your symptoms to get an instant recommendation.
                        </p>
                        <textarea
                            className="w-full h-32 rounded-xl border border-slate-700 bg-black/50 p-3 text-sm text-slate-200 focus:border-amber-500 focus:outline-none resize-none"
                            placeholder="e.g. Severe chest pain, shortness of breath..."
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                        />
                    </div>
                    {error && <p className="text-xs text-red-600">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading || !symptoms.trim()}
                        className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-black shadow-md hover:bg-amber-600 disabled:opacity-50 transition-all"
                    >
                        {loading ? "Analyzing..." : "Analyze Symptoms"}
                    </button>
                </form>
            ) : (
                <div className="flex-1 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* Assessment Result Card */}
                    <div className={`rounded-xl p-4 border ${result.severity === "critical"
                        ? "bg-red-900/20 border-red-900/50"
                        : "bg-amber-900/20 border-amber-900/50"
                        }`}>
                        <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${result.severity === "critical" ? "text-red-400" : "text-slate-400"
                            }`}>
                            Assessment
                        </div>

                        <div className="flex items-center justify-between mb-2">
                            <span className="text-slate-300 font-medium">Severity:</span>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${result.severity === "critical"
                                    ? "bg-red-900/40 text-red-300 animate-pulse"
                                    : "bg-emerald-900/40 text-emerald-300"
                                    }`}
                            >
                                {result.severity}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-slate-300 font-medium">Suggested:</span>
                            <span className="font-bold text-white capitalize">
                                {result.suggestedDepartment}
                            </span>
                        </div>
                    </div>

                    {/* Action Area */}
                    {appointment ? (
                        <div className="rounded-xl bg-emerald-900/20 border border-emerald-900/50 p-4 text-center">
                            <div className="text-3xl mb-2">✅</div>
                            <h3 className="font-bold text-emerald-400 mb-1">Appointment Confirmed!</h3>
                            <p className="text-sm text-emerald-300 mb-2">
                                Dr. {appointment.doctorId?.name}
                            </p>
                            <div className="inline-block bg-black/50 px-3 py-1 rounded-lg border border-emerald-900/50 text-xs font-mono font-bold text-emerald-400 mb-4">
                                {new Date(appointment.slot.start).toLocaleString()}
                            </div>
                            <Link to="/patient" className="text-xs font-bold text-emerald-400 underline">
                                View details in Portal
                            </Link>
                            <button onClick={reset} className="mt-4 w-full text-xs text-slate-400 hover:text-slate-200">Check another</button>
                        </div>
                    ) : result.severity === "critical" ? (
                        <div className="flex flex-col gap-3">
                            <p className="text-xs font-bold text-red-500">
                                Recommended Action: Immediate medical attention required.
                            </p>
                            {bookingError && <p className="text-xs text-red-400 bg-red-900/20 p-2 rounded">{bookingError}</p>}

                            <button
                                onClick={handleAutoBook}
                                disabled={autoBooking}
                                className="w-full rounded-xl bg-red-600 px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-red-500/30 hover:bg-red-700 hover:scale-[1.02] transition-all disabled:opacity-70 disabled:scale-100"
                            >
                                {autoBooking ? "Booking..." : "🚨 Book Immediate Appointment"}
                            </button>
                            <button
                                onClick={reset}
                                className="w-full text-xs text-slate-400 underline"
                            >
                                Cancel / Check Another
                            </button>
                        </div>
                    ) : (
                        <div className="mt-auto flex flex-col gap-2">
                            <button
                                onClick={() => setIsChatOpen(true)}
                                className="w-full rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-center text-sm font-bold text-emerald-400 hover:bg-emerald-500/20 transition-all flex items-center justify-center gap-2"
                            >
                                <span>💬</span> Chat with AI Doctor
                            </button>
                            <Link
                                to="/patient"
                                className="w-full rounded-xl bg-amber-500 px-4 py-3 text-center text-sm font-bold text-black shadow-md hover:bg-amber-600 transition-all"
                            >
                                Book Appointment →
                            </Link>
                            <button
                                onClick={reset}
                                className="w-full rounded-xl border border-slate-700 bg-black/50 px-4 py-2 text-center text-sm font-semibold text-slate-300 hover:bg-white/10 transition-all"
                            >
                                Check Another
                            </button>
                        </div>
                    )}
                </div>
            )}
            <MedicalChatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} initialContext={symptoms} />
        </div>
    );
}
