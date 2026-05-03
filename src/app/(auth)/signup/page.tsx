"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser } from "react-icons/hi";
import { LucideSparkles, Sun, Moon } from "lucide-react";

export default function SignupPage() {
    const { signup } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(true);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await signup(name, email, password);
        } catch (err: any) {
            setError(err.message || "Something went wrong");
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen w-full flex items-center justify-center px-4 py-6 font-sans transition-colors duration-500 ${isDarkMode ? "bg-[#020617]" : "bg-slate-50"}`}>

            {/* Card: overflow-hidden lagaya hai taake side bar bilkul nazar na aaye */}
            <div className={`relative w-full max-w-[390px] p-7 rounded-[2rem] shadow-2xl border transition-all duration-500 overflow-hidden ${isDarkMode
                ? "bg-[#0f172a] border-slate-800/60"
                : "bg-[#1e293b] border-slate-300 shadow-slate-200"
                }`}>

                <button
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 text-yellow-400 hover:bg-slate-700 transition-all duration-300 z-10"
                >
                    {isDarkMode ? <Sun size={18} /> : <Moon size={18} className="text-slate-400" />}
                </button>

                <div className="flex flex-col items-center mb-6">
                    <div className="mb-3 flex items-center justify-center w-11 h-11 rounded-xl bg-blue-600 shadow-lg shadow-blue-500/20">
                        <LucideSparkles className="text-white w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold tracking-tight text-white text-center">Join the Journey</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Error message ko absolute space se bachaya hai */}
                    {error && (
                        <div className="text-red-400 text-[10px] text-center mb-2">
                            {error}
                        </div>
                    )}

                    {/* Labels: Font weight medium rakha hai taake clean lage */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                        <div className="relative">
                            <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg" />
                            <input
                                type="text"
                                required
                                className="w-full bg-[#020617]/50 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-white text-sm focus:border-blue-500 transition-all outline-none"
                                placeholder="Naveed Malik"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                        <div className="relative">
                            <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg" />
                            <input
                                type="email"
                                required
                                className="w-full bg-[#020617]/50 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-white text-sm focus:border-blue-500 transition-all outline-none"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                        <div className="relative">
                            <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg" />
                            <input
                                type="password"
                                required
                                className="w-full bg-[#020617]/50 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-white text-sm focus:border-blue-500 transition-all outline-none"
                                placeholder="Min. 6 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 mt-2 text-lg"
                    >
                        <HiOutlineUser className="text-lg" />
                        {loading ? "Creating..." : "Sign Up"}
                    </button>

                    <p className="text-center text-slate-400 text-sm mt-3">
                        Already have an account?{" "}
                        <Link href="/login" className="text-blue-400 hover:text-blue-300 hover:underline font-semibold transition-colors">
                            Sign In
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}