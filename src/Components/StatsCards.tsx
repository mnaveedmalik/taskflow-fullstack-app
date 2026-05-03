//Dashboard Stats
"use client";

import {
    HiOutlineClipboardList,
    HiOutlineCheckCircle,
    HiOutlineClock,
    HiOutlineExclamation,
} from "react-icons/hi";
import { ITask } from "@/lib/types";

interface StatsCardsProps {
    tasks: ITask[];
}

export default function StatsCards({ tasks }: StatsCardsProps) {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter((t) => t.status === "pending").length;
    const highPriority = tasks.filter(
        (t) => t.priority === "high" && t.status === "pending"
    ).length;

    const stats = [
        {
            label: "Total Tasks",
            value: total,
            icon: HiOutlineClipboardList,
            color: "blue",
            bgColor: "bg-blue-500/10",
            textColor: "text-blue-400",
            borderColor: "border-blue-500/20",
        },
        {
            label: "Completed",
            value: completed,
            icon: HiOutlineCheckCircle,
            color: "green",
            bgColor: "bg-green-500/10",
            textColor: "text-green-400",
            borderColor: "border-green-500/20",
        },
        {
            label: "Pending",
            value: pending,
            icon: HiOutlineClock,
            color: "yellow",
            bgColor: "bg-yellow-500/10",
            textColor: "text-yellow-400",
            borderColor: "border-yellow-500/20",
        },
        {
            label: "High Priority",
            value: highPriority,
            icon: HiOutlineExclamation,
            color: "red",
            bgColor: "bg-red-500/10",
            textColor: "text-red-400",
            borderColor: "border-red-500/20",
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
                <div
                    key={stat.label}
                    className={`card border ${stat.borderColor} hover:scale-[1.02] transition-transform duration-200`}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-400">{stat.label}</p>
                            <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                        </div>
                        <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                            <stat.icon className={`text-2xl ${stat.textColor}`} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}