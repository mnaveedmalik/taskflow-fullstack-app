export interface IUser {
    _id: string;
    name: string;
    email: string;
    password: string;
    createdAt: Date;
}

export interface ITask {
    _id: string;
    title: string;
    description: string;
    priority: "low" | "medium" | "high";
    status: "pending" | "completed";
    dueDate: string;
    user: string;
    createdAt: string;
    updatedAt: string;
}

export type TaskFilter = "all" | "pending" | "completed";
export type TaskPriority = "low" | "medium" | "high";