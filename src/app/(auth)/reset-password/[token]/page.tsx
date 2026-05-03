"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Lock } from "lucide-react";

export default function ResetPasswordPage() {
    const { token } = useParams();
    const router = useRouter();
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            return toast.error("Passwords match nahi kar rahe!");
        }

        setLoading(true);
        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password: newPassword }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("Password kamyabi se update ho gaya!");
                router.push("/login");
            } else {
                toast.error(data.error || "Link expire ho chuka hai.");
            }
        } catch (err) {
            toast.error("Kuch masla hua, dobara koshish karein.");
        } finally {
            setLoading(false);
        }
    };

    return (
        // Main Background
        <div className="fixed inset-0 flex items-center justify-center bg-[#020617] px-4">

            {/* Darker Elevated Card */}
            <div className="w-full max-w-[380px] p-10 rounded-[2.5rem] bg-[#070c1d] border border-slate-800/40 shadow-2xl animate-in fade-in zoom-in-95 duration-300 flex flex-col items-center">

                {/* Icon Section */}
                <div className="mb-6 flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 shadow-lg shadow-blue-500/20">
                    <Lock className="text-white w-7 h-7" />
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold text-white mb-8 tracking-tight">New Password</h2>

                <form onSubmit={handleSubmit} className="w-full space-y-4">
                    <input
                        type="password"
                        required
                        placeholder="New Password"
                        className="w-full bg-[#020617] border border-slate-800/80 rounded-xl py-4 px-5 text-white text-sm focus:border-blue-500 outline-none transition-all placeholder:text-slate-500"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />

                    <input
                        type="password"
                        required
                        placeholder="Confirm New Password"
                        className="w-full bg-[#020617] border border-slate-800/80 rounded-xl py-4 px-5 text-white text-sm focus:border-blue-500 outline-none transition-all placeholder:text-slate-500"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />

                    {/* Action Buttons */}
                    <div className="pt-6 space-y-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? "Updating..." : "Update Password"}
                        </button>

                        <button
                            type="button"
                            onClick={() => router.push("/login")}
                            className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold py-3 rounded-xl transition-all text-sm border border-red-500/10"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}