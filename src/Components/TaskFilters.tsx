//Filter Buttons

"use client";

import { TaskFilter } from "@/lib/types";

interface TaskFiltersProps {
    currentFilter: TaskFilter;
    onFilterChange: (filter: TaskFilter) => void;
}

const filters: { value: TaskFilter; label: string }[] = [
    { value: "all", label: "All Tasks" },
    { value: "pending", label: "Pending" },
    { value: "completed", label: "Completed" },
];

export default function TaskFilters({
    currentFilter,
    onFilterChange,
}: TaskFiltersProps) {
    return (
        <div className="flex items-center gap-2">
            {filters.map((filter) => (
                <button
                    key={filter.value}
                    onClick={() => onFilterChange(filter.value)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${currentFilter === filter.value
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                        : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                        }`}
                >
                    {filter.label}
                </button>
            ))}
        </div>
    );
}