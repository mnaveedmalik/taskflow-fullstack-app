"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Sidebar from "@/Components/Sidebar";

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const [modal, setModal] = useState<{
        isOpen: boolean;
        type: "admin" | "remove" | null;
        userId: string;
        userName: string;
        targetRole?: string;
    }>({
        isOpen: false,
        type: null,
        userId: "",
        userName: "",
    });

    const { user, isDarkMode } = useAuth();
    const router = useRouter();

    // FIXED: Superadmin is now explicitly allowed
    useEffect(() => {
        if (user) {
            const allowedRoles = ["admin", "superadmin"];
            if (!allowedRoles.includes(user.role)) {
                toast.error("No Permission !");
                router.push("/dashboard");
            } else {
                fetchUsers();
            }
        }
    }, [user]);

    const fetchUsers = async () => {
        try {
            const res = await fetch("/api/admin/users");
            const data = await res.json();
            if (res.ok) {
                setUsers(data.users);
            }
        } catch (err) {
            toast.error("Users load karne mein masla hua");
        } finally {
            setLoading(false);
        }
    };

    const triggerAction = (type: "admin" | "remove", userId: string, userName: string, targetRole?: string) => {
        if (type === "remove" && targetRole === "admin" && user?.role !== "superadmin") {
            return toast.error("Only a Super Admin can remove other Admins!");
        }
        if (type === "remove" && targetRole === "superadmin") {
            return toast.error("Super Admin cannot be removed!");
        }
        setModal({ isOpen: true, type, userId, userName, targetRole });
    };

    const closeModal = () => setModal({ isOpen: false, type: null, userId: "", userName: "" });

    const handleConfirmedAction = async () => {
        const { type, userId } = modal;
        closeModal();

        if (type === "admin") {
            try {
                const res = await fetch("/api/admin/users", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId, role: "admin" }),
                });

                if (res.ok) {
                    setUsers((prevUsers) =>
                        prevUsers.map((u: any) =>
                            u._id === userId ? { ...u, role: "admin" } : u
                        )
                    );
                    toast.success("User ko Admin bana diya gaya!");
                }
            } catch (err) {
                toast.error("Server error occurred");
            }
        } else if (type === "remove") {
            try {
                const res = await fetch("/api/admin/users", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId }),
                });

                if (res.ok) {
                    setUsers((prevUsers) => prevUsers.filter((u: any) => u._id !== userId));
                    toast.success("User removed successfully");
                }
            } catch (err) {
                toast.error("Delete failed");
            }
        }
    };

    const bg = isDarkMode ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-900";
    const cardBg = isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm";
    const modalBg = isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200";

    if (loading) return <div className="p-10 text-center font-medium">Loading registered users...</div>;

    return (
        <div className={`min-h-screen p-6 lg:p-10 lg:pl-80 transition-colors duration-300 ${bg}`}>
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {modal.isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className={`w-full max-w-sm p-6 rounded-3xl shadow-2xl border ${modalBg}`}>
                        <h2 className="text-xl font-bold mb-2">Confirmation Required</h2>
                        <p className={`mb-6 text-sm ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                            Are you sure you want to {modal.type === "admin" ? "make" : "remove"} <span className="font-bold text-blue-500">{modal.userName}</span> {modal.type === "admin" ? "as an admin" : "from the system"}?
                        </p>
                        <div className="flex gap-3">
                            <button onClick={closeModal} className={`flex-1 px-4 py-3 rounded-xl font-semibold ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`}>Cancel</button>
                            <button onClick={handleConfirmedAction} className={`flex-1 px-4 py-3 rounded-xl font-semibold text-white ${modal.type === "admin" ? "bg-green-600" : "bg-red-600"}`}>Yes, Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold">Registered Persons</h1>
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full text-sm font-medium">Total: {users.length}</span>
                </div>

                <div className="grid gap-4">
                    {users.map((u: any) => (
                        <div key={u._id} className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${cardBg}`}>
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl overflow-hidden shrink-0 border-2 border-white/10">
                                    {u.image ? <img src={u.image} alt={u.name} className="w-full h-full object-cover" /> : u.name[0]}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h2 className="font-bold truncate">{u.name}</h2>
                                        {u.role === "admin" && <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-md uppercase font-black">Admin</span>}
                                        {u.role === "superadmin" && <span className="text-[10px] bg-purple-600 text-white px-2 py-0.5 rounded-md uppercase font-black">Super Admin</span>}
                                    </div>
                                    <p className="text-sm text-slate-500 truncate">{u.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {u.role === "user" && (
                                    <button onClick={() => triggerAction("admin", u._id, u.name)} className="px-3 py-2 bg-green-500/10 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all text-xs font-bold">Make Admin</button>
                                )}
                                {user?.id !== u._id && u.role !== "superadmin" && (
                                    <button onClick={() => triggerAction("remove", u._id, u.name, u.role)} className="px-4 py-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all text-xs font-bold shrink-0">Remove</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}