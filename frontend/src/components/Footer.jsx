import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="bg-black pt-12 pb-8">
            <div className="mx-auto max-w-7xl px-6">
                <div className="grid gap-8 md:grid-cols-4">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-black font-bold">
                                H
                            </div>
                            <span className="text-xl font-bold text-slate-100 tracking-tight">HealthPlus</span>
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed">
                            Advanced healthcare management system powered by AI. Providing world-class care with modern technology.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="font-semibold text-slate-100 mb-4">Services</h4>
                        <ul className="space-y-2 text-sm text-slate-400">
                            <li><a href="#" className="hover:text-amber-400">AI Triage</a></li>
                            <li><a href="#" className="hover:text-amber-400">Appointments</a></li>
                            <li><a href="#" className="hover:text-amber-400">Lab Results</a></li>
                            <li><a href="#" className="hover:text-amber-400">Emergency Care</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-slate-100 mb-4">Company</h4>
                        <ul className="space-y-2 text-sm text-slate-400">
                            <li><a href="#" className="hover:text-amber-400">About Us</a></li>
                            <li><a href="#" className="hover:text-amber-400">Doctors</a></li>
                            <li><a href="#" className="hover:text-amber-400">Careers</a></li>
                            <li><a href="#" className="hover:text-amber-400">Privacy Policy</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-slate-100 mb-4">Contact</h4>
                        <ul className="space-y-2 text-sm text-slate-400">
                            <li>Health plus Hospital</li>
                            <li>VIT Vellore</li>
                            <li>9392340864</li>
                            <li>karnamgagan2923@gmail.com</li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 pt-8 text-center text-xs text-slate-500">
                    <p>&copy; {new Date().getFullYear()} HealthPlus. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
