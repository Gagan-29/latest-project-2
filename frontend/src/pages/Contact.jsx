import { useState } from "react";


export default function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // In a real app, send to backend here
        setTimeout(() => {
            setSubmitted(true);
            setFormData({ name: "", email: "", subject: "", message: "" });
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-black bg-cover bg-center bg-fixed pt-16 bg-blend-soft-light">
            <div className="mx-auto max-w-7xl px-6 py-12">
                <div className="mb-12 text-center rounded-3xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md">
                    <h1 className="text-4xl font-bold text-white tracking-tight">Contact Us</h1>
                    <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto font-medium">
                        We are here to help. Reach out to us for any queries or assistance.
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                    {/* Contact Info */}
                    <div className="flex flex-col gap-6">
                        <div className="rounded-3xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md">
                            <h3 className="mb-6 text-xl font-bold text-slate-100">Get in Touch</h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-xl text-amber-400">
                                        📍
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-200">Address</h4>
                                        <p className="text-slate-400">Health plus Hospital<br />VIT Vellore, Tamil Nadu - 632014</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-xl text-amber-400">
                                        📞
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-200">Phone</h4>
                                        <p className="text-slate-400 flex flex-col">
                                            <span>Emergency: 939-234-0864</span>
                                            <span>Support: +1-800-MED-HELP</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-xl text-amber-400">
                                        ✉️
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-200">Email</h4>
                                        <p className="text-slate-400">karnamgagan2923@gmail.com</p>
                                        <p className="text-slate-400">support@healthplus.com</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="h-64 overflow-hidden rounded-3xl border border-white/10 bg-black/40 shadow-xl backdrop-blur-md">
                            {/* Placeholder Map - In production use Google Maps iframe */}
                            <div className="h-full w-full bg-slate-900/50 flex items-center justify-center text-slate-500">
                                <span className="flex items-center gap-2">
                                    🗺️ Map View (VIT Vellore)
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="rounded-3xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md">
                        <h3 className="mb-6 text-xl font-bold text-slate-100">Send us a Message</h3>

                        {submitted ? (
                            <div className="flex h-full flex-col items-center justify-center text-center py-12">
                                <div className="mb-4 text-5xl">✅</div>
                                <h4 className="text-xl font-bold text-slate-100">Message Sent!</h4>
                                <p className="text-slate-300 mt-2">Thank you for contacting us. We will get back to you shortly.</p>
                                <button
                                    onClick={() => setSubmitted(false)}
                                    className="mt-6 text-amber-400 hover:text-amber-300 font-medium"
                                >
                                    Send another message
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Name</label>
                                        <input
                                            required
                                            className="w-full rounded-xl border border-slate-700 bg-black/50 text-slate-200 px-4 py-2 focus:border-amber-500 focus:outline-none"
                                            placeholder="Your name"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-300">Email</label>
                                        <input
                                            required
                                            type="email"
                                            className="w-full rounded-xl border border-slate-700 bg-black/50 text-slate-200 px-4 py-2 focus:border-amber-500 focus:outline-none"
                                            placeholder="you@example.com"
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">Subject</label>
                                    <input
                                        required
                                        className="w-full rounded-xl border border-slate-700 bg-black/50 text-slate-200 px-4 py-2 focus:border-amber-500 focus:outline-none"
                                        placeholder="How can we help?"
                                        value={formData.subject}
                                        onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300">Message</label>
                                    <textarea
                                        required
                                        rows={4}
                                        className="w-full rounded-xl border border-slate-700 bg-black/50 text-slate-200 px-4 py-2 focus:border-amber-500 focus:outline-none"
                                        placeholder="Write your message here..."
                                        value={formData.message}
                                        onChange={e => setFormData({ ...formData, message: e.target.value })}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-black shadow-lg shadow-amber-500/30 hover:bg-amber-600 hover:scale-[1.02] transition-all"
                                >
                                    Send Message
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
