//Dashboard Layout (With Sidebar)

"use client";

import { useState } from "react";
import Sidebar from "@/Components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-950">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* Main content with left margin for sidebar on desktop */}
            <div className="lg:ml-72">
                <main>
                    {/* Pass the sidebar toggle to children via a wrapper */}
                    <div>
                        {/* We'll use a custom approach to pass onMenuClick */}
                        {typeof children === "object" ? (
                            <DashboardContent onMenuClick={() => setSidebarOpen(true)}>
                                {children}
                            </DashboardContent>
                        ) : (
                            children
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}

function DashboardContent({
    children,
    onMenuClick,
}: {
    children: React.ReactNode;
    onMenuClick: () => void;
}) {
    return (
        <div>
            {/* Mobile menu button */}
            <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 lg:hidden">
                <div className="px-4 py-3">
                    <button
                        onClick={onMenuClick}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>
            </header>
            {children}
        </div>
    );
}