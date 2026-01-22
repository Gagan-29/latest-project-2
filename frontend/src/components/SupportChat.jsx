import { useState, useRef, useEffect } from "react";
import { api } from "../api/client";

export default function SupportChat() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: "assistant", text: "Hello! I can help you with hospital hours and doctor availability." }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: "user", text: userMsg }]);
        setInput("");
        setLoading(true);

        try {
            const res = await api.post("/support/chat", { message: userMsg });
            setMessages(prev => [...prev, { role: "assistant", text: res.data.response }]);
        } catch (err) {
            setMessages(prev => [...prev, { role: "assistant", text: "Sorry, I am having trouble connecting right now." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            {isOpen && (
                <div className="w-80 overflow-hidden rounded-2xl border border-white/40 bg-white/80 shadow-2xl backdrop-blur-md">
                    {/* Header */}
                    <div className="bg-amber-500 px-4 py-3 text-black flex justify-between items-center">
                        <h3 className="font-semibold text-sm">AI Support</h3>
                        <button onClick={() => setIsOpen(false)} className="hover:text-amber-900">×</button>
                    </div>

                    {/* Chat Area */}
                    <div
                        ref={scrollRef}
                        className="h-80 overflow-y-auto p-4 flex flex-col gap-3 text-sm"
                    >
                        {messages.map((m, i) => (
                            <div
                                key={i}
                                className={`max-w-[85%] rounded-xl px-3 py-2 ${m.role === "user"
                                    ? "self-end bg-amber-500 text-black"
                                    : "self-start bg-white/60 border border-white/50 text-slate-800"
                                    }`}
                            >
                                {m.text}
                            </div>
                        ))}
                        {loading && (
                            <div className="self-start text-xs text-slate-500 animate-pulse">Typing...</div>
                        )}
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSend} className="border-t border-white/30 p-2 bg-white/50">
                        <div className="flex gap-2">
                            <input
                                className="flex-1 rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-black focus:outline-none focus:border-amber-500"
                                placeholder="Ask about hours or doctors..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="rounded-lg bg-amber-500 px-3 py-2 text-black hover:bg-amber-600 disabled:opacity-50"
                            >
                                →
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-black shadow-lg shadow-amber-500/30 hover:bg-amber-600 hover:scale-110 transition-all border-2 border-white"
            >
                {isOpen ? (
                    <span className="text-xl font-bold">×</span>
                ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                )}
            </button>
        </div>
    );
}
