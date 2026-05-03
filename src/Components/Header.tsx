// Top Header

"use client";

import { HiOutlineMenuAlt2, HiOutlineSearch } from "react-icons/hi";

interface HeaderProps {
    onMenuClick: () => void;
    title: string;
}

export default function Header({ onMenuClick, title }: HeaderProps) {
    return (
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
            <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden text-slate-400 hover:text-white transition-colors"
                    >
                        <HiOutlineMenuAlt2 className="text-2xl" />
                    </button>
                    <h1 className="text-2xl font-bold text-white">{title}</h1>
                </div>

                {/* Search */}
                <div className="hidden sm:flex items-center gap-2 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 w-80">
                    <HiOutlineSearch className="text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        className="bg-transparent text-slate-100 placeholder-slate-500 outline-none w-full text-sm"
                    />
                </div>
            </div>
        </header>
    );
}