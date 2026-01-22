import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

import doctorAvatar from "../assets/doctor-avatar.png";

export default function DoctorsList() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/doctors")
            .then(res => setDoctors(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen bg-black bg-cover bg-center bg-fixed pt-16 bg-blend-soft-light"
        >
            <div className="mx-auto max-w-7xl px-6 py-12">
                <div className="mb-12 text-center rounded-3xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md">
                    <h1 className="text-4xl font-bold text-white tracking-tight">Meet Our Specialists</h1>
                    <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto font-medium">
                        World-class care from our team of experienced professionals. Book an appointment today.
                    </p>
                </div>

                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-64 rounded-2xl bg-white/5 animate-pulse border border-white/10"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {doctors.map((doc) => (
                            <div
                                key={doc._id}
                                className="group relative flex flex-col items-center rounded-3xl border border-white/10 bg-black/40 p-6 shadow-xl backdrop-blur-md transition-all hover:-translate-y-1 hover:shadow-2xl hover:bg-white/5"
                            >
                                <div className="mb-4 h-32 w-32 overflow-hidden rounded-full border-4 border-white/20 shadow-lg">
                                    <img
                                        src={doctorAvatar}
                                        alt={doc.name}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                </div>

                                <h3 className="text-xl font-bold text-slate-100">{doc.name}</h3>
                                <span className="mb-4 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 mt-2 border border-amber-500/30">
                                    {doc.department || "General"}
                                </span>

                                <div className="flex flex-wrap justify-center gap-2 mb-6">
                                    {(doc.specialties || []).slice(0, 3).map((spec, i) => (
                                        <span key={i} className="text-xs text-slate-400 bg-white/5 px-2 py-1 rounded border border-white/10">
                                            {spec}
                                        </span>
                                    ))}
                                </div>

                                <Link
                                    to="/login"
                                    className="mt-auto w-full rounded-xl bg-amber-500 px-4 py-2.5 text-center text-sm font-bold text-black shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-600 hover:scale-105 active:scale-95"
                                >
                                    Book Appointment
                                </Link>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && doctors.length === 0 && (
                    <div className="text-center text-slate-400 py-12">
                        No doctors found. Please check back later.
                    </div>
                )}
            </div>
        </div>
    );
}
