//Task Card Component

"use client";

import { ITask } from "@/lib/types";
import { format } from "date-fns";
import {
    HiOutlineCheck,
    HiOutlinePencil,
    HiOutlineTrash,
    HiOutlineCalendar,
} from "react-icons/hi";

interface TaskCardProps {
    task: ITask;
    onToggleComplete: (task: ITask) => void;
    onEdit: (task: ITask) => void;
    onDelete: (taskId: string) => void;
}

const priorityConfig = {
    high: {
        label: "High",
        dotColor: "bg-red-400",
        badgeBg: "bg-red-500/10",
        badgeText: "text-red-400",
        borderColor: "border-red-500/20",
    },
    medium: {
        label: "Medium",
        dotColor: "bg-yellow-400",
        badgeBg: "bg-yellow-500/10",
        badgeText: "text-yellow-400",
        borderColor: "border-yellow-500/20",
    },
    low: {
        label: "Low",
        dotColor: "bg-green-400",
        badgeBg: "bg-green-500/10",
        badgeText: "text-green-400",
        borderColor: "border-green-500/20",
    },
};

export default function TaskCard({
    task,
    onToggleComplete,
    onEdit,
    onDelete,
}: TaskCardProps) {
    const priority = priorityConfig[task.priority];
    const isCompleted = task.status === "completed";

    return (
        <div
            className={`card border ${priority.borderColor} hover:shadow-lg transition-all duration-200 group ${isCompleted ? "opacity-60" : ""
                }`}
        >
            <div className="flex items-start gap-4">
                {/* Checkbox */}
                <button
                    onClick={() => onToggleComplete(task)}
                    className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${isCompleted
                        ? "bg-green-500 border-green-500"
                        : "border-slate-600 hover:border-blue-500"
                        }`}
                >
                    {isCompleted && <HiOutlineCheck className="text-white text-sm" />}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                        <h3
                            className={`font-semibold text-lg ${isCompleted ? "line-through text-slate-500" : "text-white"
                                }`}
                        >
                            {task.title}
                        </h3>
                        <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${priority.badgeBg} ${priority.badgeText}`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${priority.dotColor}`}></span>
                            {priority.label}
                        </span>
                    </div>

                    {task.description && (
                        <p className="text-slate-400 text-sm mb-2 line-clamp-2">
                            {task.description}
                        </p>
                    )}

                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                        <HiOutlineCalendar />
                        <span>
                            Due: {format(new Date(task.dueDate), "MMM dd, yyyy")}
                        </span>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                        onClick={() => onEdit(task)}
                        className="p-2 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                    >
                        <HiOutlinePencil className="text-lg" />
                    </button>
                    <button
                        onClick={() => onDelete(task._id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                        <HiOutlineTrash className="text-lg" />
                    </button>
                </div>
            </div>
        </div>
    );
}