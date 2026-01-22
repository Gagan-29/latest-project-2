

const services = [
    {
        title: "24/7 Emergency Care",
        description: "Immediate medical attention for critical conditions with our state-of-the-art emergency unit available round the clock.",
        icon: "🚑"
    },
    {
        title: "Online Consultations",
        description: "Connect with our top specialists from the comfort of your home via secure video and chat consultations.",
        icon: "💻"
    },
    {
        title: "Advanced Diagnostics",
        description: "Comprehensive lab tests and imaging services with quick turnaround times and AI-powered report summaries.",
        icon: "🔬"
    },
    {
        title: "Digital Pharmacy",
        description: "Order prescribed medicines online and get them delivered to your doorstep or pick up from our in-house pharmacy.",
        icon: "💊"
    },
    {
        title: "AI Symptom Triage",
        description: "Use our smart AI tool to analyze your symptoms and get instant recommendations on the right specialist to visit.",
        icon: "🤖"
    },
    {
        title: "Health Checkups",
        description: "Preventive health packages tailored for all age groups to ensure you stay on top of your well-being.",
        icon: "📋"
    }
];

export default function Services() {
    return (
        <div className="min-h-screen bg-black bg-cover bg-center bg-fixed pt-16 bg-blend-soft-light"
        >
            <div className="mx-auto max-w-7xl px-6 py-12">
                <div className="mb-12 text-center rounded-3xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md">
                    <h1 className="text-4xl font-bold text-white tracking-tight">Our Services</h1>
                    <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto font-medium">
                        Comprehensive healthcare solutions powered by technology and compassion.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {services.map((service, index) => (
                        <div
                            key={index}
                            className="group rounded-3xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md transition-all hover:-translate-y-1 hover:shadow-2xl hover:bg-white/5"
                        >
                            <div className="mb-4 text-4xl">{service.icon}</div>
                            <h3 className="mb-2 text-xl font-bold text-slate-100 group-hover:text-amber-400 transition-colors">
                                {service.title}
                            </h3>
                            <p className="text-slate-300 leading-relaxed">
                                {service.description}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-16 rounded-3xl border border-white/10 bg-black/40 p-8 text-center text-white shadow-xl backdrop-blur-md">
                    <h2 className="text-2xl font-bold mb-4">Need help choosing a service?</h2>
                    <p className="mb-6 opacity-80 text-slate-300">Our support team is available 24/7 to guide you.</p>
                    <div className="flex justify-center gap-4">
                        <a href="/login" className="rounded-xl bg-white/10 border border-white/20 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-white/20 transition-all">
                            Book an Appointment
                        </a>
                        <span className="flex items-center px-6 py-3 font-semibold border border-white/10 rounded-xl bg-black/20 text-amber-300">
                            Call +1-800-MED-HELP
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
