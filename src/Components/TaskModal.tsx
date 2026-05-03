//Add/Edit Task Modal

"use client";

import { useState, useEffect } from "react";
import { ITask, TaskPriority } from "@/lib/types";
import { HiOutlineX } from "react-icons/hi";

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (taskData: {
        title: string;
        description: string;
        priority: TaskPriority;
        dueDate: string;
    }) => void;
    editTask?: ITask | null;
}

export default function TaskModal({
    isOpen,
    onClose,
    onSave,
    editTask,
}: TaskModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState<TaskPriority>("medium");
    const [dueDate, setDueDate] = useState("");

    useEffect(() => {
        if (editTask) {
            setTitle(editTask.title);
            setDescription(editTask.description);
            setPriority(editTask.priority);
            setDueDate(editTask.dueDate.split("T")[0]);
        } else {
            setTitle("");
            setDescription("");
            setPriority("medium");
            setDueDate("");
        }
    }, [editTask, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ title, description, priority, dueDate });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                {/* Header - Fixed at top */}
                <div className="flex items-center justify-between p-6 border-b border-slate-800 shrink-0">
                    <h2 className="text-xl font-bold text-white">
                        {editTask ? "Edit Task" : "Create New Task"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                    >
                        <HiOutlineX className="text-xl" />
                    </button>
                </div>

                {/* Form Wrapper with Scroll */}
                <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
                    {/* Scrollable Content Area */}
                    <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Task Title *
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="input-field"
                                placeholder="Enter task title"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Description
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="input-field resize-none"
                                placeholder="Enter task description (optional)"
                                rows={3}
                            />
                        </div>

                        {/* Priority */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Priority
                            </label>
                            <div className="flex gap-3">
                                {(["low", "medium", "high"] as TaskPriority[]).map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setPriority(p)}
                                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium capitalize transition-all duration-200 border ${priority === p
                                            ? p === "high"
                                                ? "bg-red-500/20 border-red-500/50 text-red-400"
                                                : p === "medium"
                                                    ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-400"
                                                    : "bg-green-500/20 border-green-500/50 text-green-400"
                                            : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Due Date */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Due Date *
                            </label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    {/* Actions - Fixed at bottom */}
                    <div className="flex gap-3 p-6 border-t border-slate-800 shrink-0">
                        <button type="button" onClick={onClose} className="flex-1 py-2.5 px-4 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium transition-all">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary flex-1">
                            {editTask ? "Update Task" : "Create Task"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}