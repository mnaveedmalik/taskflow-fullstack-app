"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { LucideSparkles, Sun, Moon } from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(true);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.message || "Invalid credentials");
            setLoading(false);
        }
    };

    // --- SMART FORGOT PASSWORD FUNCTION ---
    const handleQuickForgot = async () => {
        if (!email) {
            return toast.error("Pehle apna email toh likhein!");
        }

        const loadingToast = toast.loading("Checking email & sending link...");
        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (res.ok) {
                toast.success("Reset link aapke email par bhej diya gaya hai!", { id: loadingToast });
            } else {
                const data = await res.json();
                toast.error(data.error || "User nahi mila ya koi masla hai.", { id: loadingToast });
            }
        } catch (err) {
            toast.error("Service error! Dobara koshish karein.", { id: loadingToast });
        }
    };

    return (
        <div className={`min-h-screen w-full flex items-center justify-center px-4 font-sans transition-colors duration-500 ${isDarkMode ? "bg-[#020617]" : "bg-slate-50"}`}>

            {/* Main Card */}
            <div
                className={`relative w-full max-w-[380px] p-8 rounded-[2rem] shadow-2xl border transition-all duration-500 ${isDarkMode
                    ? "bg-[#0f172a] border-slate-800/60"
                    : "bg-[#1e293b] border-slate-300 shadow-slate-200"
                    }`}
                onMouseLeave={() => setShowForm(false)}
            >
                {/* Theme Toggle Icon */}
                <button
                    type="button"
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 text-yellow-400 hover:bg-slate-700 transition-all duration-300 z-10"
                >
                    {isDarkMode ? <Sun size={18} /> : <Moon size={18} className="text-slate-400" />}
                </button>

                {/* Logo & Header */}
                <div className="flex flex-col items-center mb-6">
                    <div className="mb-4 flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 shadow-lg shadow-blue-500/20">
                        <LucideSparkles className="text-white w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">
                        Welcome, Champion
                    </h2>
                    <p className="text-sm mt-1 text-slate-400">
                        Ready to conquer your tasks?
                    </p>
                </div>

                <div className="relative overflow-hidden min-h-[80px] flex flex-col justify-center">
                    {!showForm ? (
                        <div
                            className="group relative p-[1px] rounded-xl overflow-hidden cursor-pointer"
                            onMouseEnter={() => setShowForm(true)}
                        >
                            <div className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#3b82f6_0%,#0f172a_50%,#3b82f6_100%)]" />

                            <div className="relative flex items-center justify-center w-full bg-[#1e293b] py-4 rounded-[10px] text-white font-bold text-base group-hover:bg-slate-800 transition-all">
                                Get Started
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-2 rounded-lg text-[10px] text-center">
                                    {error}
                                </div>
                            )}

                            <input
                                type="email"
                                required
                                className="w-full bg-[#020617] border border-slate-800 rounded-xl py-3 px-4 text-white text-sm focus:border-blue-500 transition-all outline-none"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />

                            <div>
                                <input
                                    type="password"
                                    required
                                    className="w-full bg-[#020617] border border-slate-800 rounded-xl py-3 px-4 text-white text-sm focus:border-blue-500 transition-all outline-none"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                {/* --- Forgot Password Smart Button --- */}
                                <div className="flex justify-end mt-1 px-1">
                                    <button
                                        type="button"
                                        onClick={handleQuickForgot}
                                        className="text-[12px] font-bold text-blue-400 hover:text-blue-300 transition-colors bg-transparent border-none cursor-pointer outline-none"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50"
                            >
                                {loading ? "Signing In..." : "Sign In"}
                            </button>

                            <p className="text-center text-slate-400 text-sm mt-3">
                                Don't have an account?{" "}
                                <Link href="/signup" className="text-blue-400 hover:text-blue-300 hover:underline font-bold transition-colors">
                                    Create Account
                                </Link>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}