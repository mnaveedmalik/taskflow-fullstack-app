"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

// 1. User interface mein 'role' add kiya taake TypeScript error khatam ho jaye
interface User {
    id: string;
    name: string;
    email: string;
    image?: string;
    role: string; // Naya field add kiya
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isDarkMode: boolean;
    toggleTheme: () => void;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isDarkMode, setIsDarkMode] = useState(true);

    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "light") {
            setIsDarkMode(false);
        }
        checkUser();
    }, []);

    const toggleTheme = () => {
        setIsDarkMode((prev) => {
            const newMode = !prev;
            localStorage.setItem("theme", newMode ? "dark" : "light");
            return newMode;
        });
    };

    const checkUser = async () => {
        try {
            const res = await fetch("/api/auth/me", { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                // data.user mein ab role bhi aayega jo backend se humne bheja hai
                setUser(data.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login failed");
        setUser(data.user);
        window.location.href = "/dashboard";
    };

    const signup = async (name: string, email: string, password: string) => {
        const res = await fetch("/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Signup failed");
        setUser(data.user);
        window.location.href = "/dashboard";
    };

    const logout = async () => {
        try {
            await fetch("/api/auth/me", { method: "DELETE" });
            setUser(null);
            window.location.replace("/login");
        } catch (error) {
            window.location.replace("/login");
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, isDarkMode, toggleTheme, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
    return context;
}