//Task Pages

"use client";

import { useState, useEffect } from "react";
import { ITask, TaskFilter } from "@/lib/types";

import TaskCard from "@/Components/TaskCard";

import TaskFilters from "@/Components/TaskFilters";

import TaskModal from "@/Components/TaskModal";
import toast from "react-hot-toast";
import { HiOutlinePlus } from "react-icons/hi";

export default function TasksPage() {
    const [tasks, setTasks] = useState<ITask[]>([]);
    const [filter, setFilter] = useState<TaskFilter>("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<ITask | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await fetch("/api/tasks");
            const data = await res.json();
            if (res.ok) setTasks(data.tasks);
        } catch {
            toast.error("Failed to fetch tasks");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveTask = async (taskData: {
        title: string;
        description: string;
        priority: "low" | "medium" | "high";
        dueDate: string;
    }) => {
        try {
            if (editingTask) {
                const res = await fetch(`/api/tasks/${editingTask._id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(taskData),
                });
                const data = await res.json();
                if (res.ok) {
                    setTasks((prev) =>
                        prev.map((t) => (t._id === editingTask._id ? data.task : t))
                    );
                    toast.success("Task updated! ✏️");
                }
            } else {
                const res = await fetch("/api/tasks", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(taskData),
                });
                const data = await res.json();
                if (res.ok) {
                    setTasks((prev) => [data.task, ...prev]);
                    toast.success("Task created! ✅");
                }
            }
        } catch {
            toast.error("Something went wrong");
        }
        setEditingTask(null);
    };

    const handleToggleComplete = async (task: ITask) => {
        const newStatus = task.status === "completed" ? "pending" : "completed";
        try {
            const res = await fetch(`/api/tasks/${task._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await res.json();
            if (res.ok) {
                setTasks((prev) =>
                    prev.map((t) => (t._id === task._id ? data.task : t))
                );
            }
        } catch {
            toast.error("Failed to update");
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (!confirm("Delete this task?")) return;
        try {
            const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
            if (res.ok) {
                setTasks((prev) => prev.filter((t) => t._id !== taskId));
                toast.success("Deleted! 🗑️");
            }
        } catch {
            toast.error("Failed to delete");
        }
    };

    const filteredTasks = tasks.filter((task) => {
        if (filter === "pending") return task.status === "pending";
        if (filter === "completed") return task.status === "completed";
        return true;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">All Tasks</h1>
                    <p className="text-slate-400 mt-1">
                        {tasks.length} total tasks · {tasks.filter((t) => t.status === "pending").length} pending
                    </p>
                </div>
                <button
                    onClick={() => {
                        setEditingTask(null);
                        setIsModalOpen(true);
                    }}
                    className="btn-primary flex items-center gap-2 w-fit"
                >
                    <HiOutlinePlus className="text-lg" />
                    Add Task
                </button>
            </div>

            <TaskFilters currentFilter={filter} onFilterChange={setFilter} />

            <div className="space-y-3">
                {filteredTasks.length === 0 ? (
                    <div className="card text-center py-12">
                        <div className="text-6xl mb-4">📋</div>
                        <h3 className="text-xl font-semibold text-white mb-2">No tasks here</h3>
                        <p className="text-slate-400">
                            {filter === "all"
                                ? "Start by creating a new task!"
                                : `No ${filter} tasks found.`}
                        </p>
                    </div>
                ) : (
                    filteredTasks.map((task) => (
                        <TaskCard
                            key={task._id}
                            task={task}
                            onToggleComplete={handleToggleComplete}
                            onEdit={(t) => {
                                setEditingTask(t);
                                setIsModalOpen(true);
                            }}
                            onDelete={handleDeleteTask}
                        />
                    ))
                )}
            </div>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingTask(null);
                }}
                onSave={handleSaveTask}
                editTask={editingTask}
            />
        </div>
    );
}