"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { HiOutlineViewGrid, HiOutlineClipboardList, HiOutlineLogout, HiOutlineX } from "react-icons/hi";
import { LucideSparkles, Camera } from "lucide-react";
import toast from "react-hot-toast";

export default function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const pathname = usePathname();
    const { user, logout, isDarkMode } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) return toast.error("File too large (Max 2MB)");

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = async () => {
            setUploading(true);
            try {
                const res = await fetch("/api/auth/profile-image", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ image: reader.result }),
                });
                if (res.ok) {
                    toast.success("Profile updated!");
                    window.location.reload();
                } else {
                    toast.error("Upload failed");
                }
            } catch (error) {
                toast.error("Upload error");
            } finally {
                setUploading(false);
            }
        };
    };

    const sidebarBg = isDarkMode ? "bg-slate-900" : "bg-slate-100";
    const borderColor = isDarkMode ? "border-slate-800" : "border-slate-300";
    const headingColor = isDarkMode ? "text-white" : "text-slate-900";
    const navTextColor = isDarkMode ? "text-slate-400" : "text-slate-700";

    return (
        <>
            {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}

            <aside
                className={`fixed top-0 left-0 h-full w-72 border-r z-50 transition-all duration-300 ${sidebarBg} ${borderColor} ${isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"}`}
            >
                <div className={`flex items-center justify-between p-6 border-b ${borderColor}`}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <LucideSparkles className="text-white w-6 h-6" />
                        </div>
                        <span className={`text-xl font-bold ${headingColor}`}>TaskFlow</span>
                    </div>

                    <button onClick={onClose} className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-slate-200 transition-all">
                        <HiOutlineX size={24} />
                    </button>
                </div>

                {/* --- NAVIGATION LINKS (Only visible if user is logged in) --- */}
                {user && (
                    <nav className="p-4 space-y-2 mt-4">
                        {[{ href: "/dashboard", label: "Dashboard", icon: HiOutlineViewGrid }, { href: "/tasks", label: "Tasks", icon: HiOutlineClipboardList }].map((item) => (
                            <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${pathname === item.href ? "bg-blue-600 text-white shadow-lg" : `${navTextColor} hover:bg-blue-600/10 hover:text-blue-600`}`}>
                                <item.icon className="text-xl" />{item.label}
                            </Link>
                        ))}

                        {/* Admin Access */}
                        {(user?.role === "admin" || user?.role === "superadmin") && (
                            <Link
                                href="/admin/users"
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${pathname === "/admin/users"
                                    ? "bg-blue-700 text-white shadow-lg"
                                    : `${navTextColor} hover:bg-blue-600/10 hover:text-blue-600`
                                    }`}
                            >
                                <HiOutlineViewGrid className="text-xl" />
                                Registered Users
                            </Link>
                        )}
                    </nav>
                )}

                {/* --- BOTTOM PROFILE SECTION (Only visible if user is logged in) --- */}
                {user && (
                    <div className={`absolute bottom-0 left-0 right-0 p-4 border-t ${borderColor}`}>
                        <div className="flex items-center gap-3 px-4 py-3 mb-2">
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="relative w-12 h-12 rounded-full overflow-hidden bg-blue-500 cursor-pointer shrink-0 group z-10"
                            >
                                {uploading ? (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
                                    </div>
                                ) : user?.image ? (
                                    <img src={user.image} className="w-full h-full object-cover" alt="user" />
                                ) : (
                                    <span className="text-white font-bold flex items-center justify-center h-full text-lg">{user?.name?.[0]}</span>
                                )}

                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity pointer-events-none">
                                    <Camera className="text-white w-5 h-5" />
                                </div>
                            </div>

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageChange}
                                className="hidden"
                                accept="image/*"
                            />

                            <div className="flex-1 min-w-0">
                                <p className={`text-sm font-bold truncate ${headingColor}`}>{user?.name || "M Naveed"}</p>
                                <p className="text-xs truncate text-slate-500 mb-1">{user?.email}</p>

                                {user?.role === "admin" && (
                                    <span className="text-[10px] text-blue-500 font-black uppercase tracking-wider bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                                        Admin Account
                                    </span>
                                )}
                                {user?.role === "superadmin" && (
                                    <span className="text-[10px] text-indigo-400 font-black uppercase tracking-wider bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-500/30">
                                        Super Admin
                                    </span>
                                )}
                            </div>
                        </div>

                        <button onClick={logout} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all w-full font-medium ${isDarkMode ? "text-slate-400 hover:text-red-400 hover:bg-red-500/10" : "text-slate-700 hover:text-red-600 hover:bg-red-50"}`}>
                            <HiOutlineLogout className="text-xl" /> Sign Out
                        </button>
                    </div>
                )}
            </aside>
        </>
    );
}