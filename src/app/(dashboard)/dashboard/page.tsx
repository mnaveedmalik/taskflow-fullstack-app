"use client";

import { useState, useEffect } from "react";
import { ITask, TaskFilter } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import StatsCards from "@/Components/StatsCards";
import TaskCard from "@/Components/TaskCard";
import TaskFilters from "@/Components/TaskFilters";
import TaskModal from "@/Components/TaskModal";
import toast from "react-hot-toast";
import { HiOutlinePlus, HiOutlineSun, HiOutlineMoon } from "react-icons/hi";
import Sidebar from "@/Components/Sidebar";

export default function DashboardPage() {
    const [tasks, setTasks] = useState<ITask[]>([]);
    const [filter, setFilter] = useState<TaskFilter>("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<ITask | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { isDarkMode, toggleTheme } = useAuth();

    // --- NEW STATES FOR CUSTOM DELETE MODAL ---
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

    useEffect(() => { fetchTasks(); }, []);

    const fetchTasks = async () => {
        try {
            const res = await fetch("/api/tasks");
            const data = await res.json();
            if (res.ok) setTasks(data.tasks);
        } catch (error) {
            toast.error("Failed to fetch tasks");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveTask = async (taskData: any) => {
        const method = editingTask ? "PUT" : "POST";
        const url = editingTask ? `/api/tasks/${editingTask._id}` : "/api/tasks";
        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(taskData)
            });
            if (res.ok) {
                fetchTasks();
                toast.success(editingTask ? "Task updated!" : "Task created!");
            }
        } catch (error) {
            toast.error("Error saving task");
        }
        setIsModalOpen(false);
        setEditingTask(null);
    };

    // --- UPDATED DELETE LOGIC WITH CUSTOM MODAL ---
    const handleDeleteClick = (id: string) => {
        setTaskToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!taskToDelete) return;
        try {
            const res = await fetch(`/api/tasks/${taskToDelete}`, { method: "DELETE" });
            if (res.ok) {
                setTasks(tasks.filter(t => t._id !== taskToDelete));
                toast.success("Task deleted");
            }
        } catch (error) {
            toast.error("Delete failed");
        } finally {
            setIsDeleteModalOpen(false);
            setTaskToDelete(null);
        }
    };

    // --- TOGGLE COMPLETE LOGIC ---
    const handleToggleComplete = async (task: ITask) => {
        const newStatus = task.status === "completed" ? "pending" : "completed";
        try {
            const res = await fetch(`/api/tasks/${task._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                fetchTasks();
                toast.success("Status updated");
            }
        } catch (error) {
            toast.error("Update failed");
        }
    };

    const pageBg = isDarkMode ? "bg-slate-950" : "bg-slate-200";
    const titleColor = isDarkMode ? "text-white" : "text-slate-900";
    const subTextColor = isDarkMode ? "text-slate-400" : "text-slate-700";

    if (loading) return (
        <div className={`flex items-center justify-center h-screen ${pageBg}`}>
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className={`min-h-screen p-6 lg:p-8 space-y-8 transition-colors duration-300 ${pageBg}`}>
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className={`text-3xl font-bold ${titleColor}`}>Dashboard</h1>
                        <p className={`${subTextColor} mt-1`}>Welcome back! Here's your task overview.</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleTheme}
                        className={`p-3 rounded-xl border transition-all z-10 ${isDarkMode
                            ? "bg-slate-900 border-slate-800 text-yellow-400 shadow-lg"
                            : "bg-white border-slate-300 text-slate-700 shadow-md"
                            }`}
                    >
                        {isDarkMode ? <HiOutlineSun size={20} /> : <HiOutlineMoon size={20} />}
                    </button>
                    <button
                        onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
                        className="bg-blue-600 text-white flex items-center gap-2 px-5 py-3 rounded-xl font-semibold shadow-lg shadow-blue-600/20 active:scale-95 transition-transform"
                    >
                        <HiOutlinePlus className="text-xl" />
                        Add Task
                    </button>
                </div>
            </div>

            <StatsCards tasks={tasks} />

            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 ${isDarkMode ? "border-slate-800" : "border-slate-300"}`}>
                <h2 className={`text-xl font-semibold ${titleColor}`}>Recent Tasks</h2>
                <TaskFilters currentFilter={filter} onFilterChange={setFilter} />
            </div>

            <div className="space-y-4">
                {tasks.filter(t => filter === "all" ? true : t.status === filter).map(task => (
                    <TaskCard
                        key={task._id}
                        task={task}
                        onToggleComplete={() => handleToggleComplete(task)}
                        onEdit={() => { setEditingTask(task); setIsModalOpen(true); }}
                        onDelete={() => handleDeleteClick(task._id)}
                    />
                ))}
            </div>

            <TaskModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingTask(null); }} onSave={handleSaveTask} editTask={editingTask} />

            {/* --- BEAUTIFUL DELETE CONFIRMATION MODAL --- */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all">
                    <div className={`w-full max-w-sm rounded-2xl p-6 border shadow-2xl animate-in fade-in zoom-in duration-200 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
                        <h2 className={`text-xl font-bold mb-2 ${titleColor}`}>Delete Task?</h2>
                        <p className="text-slate-500 mb-6 text-sm">Kya aap waqai is task ko hamesha ke liye khatam karna chahte hain? Ye action wapas nahi ho sakega.</p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all ${isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 px-4 py-3 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 active:scale-95"
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}