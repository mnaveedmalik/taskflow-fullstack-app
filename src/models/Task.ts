import mongoose, { Schema, Document } from "mongoose";

export interface ITaskDocument extends Document {
    title: string;
    description: string;
    priority: "low" | "medium" | "high";
    status: "pending" | "completed";
    dueDate: Date;
    user: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const TaskSchema = new Schema<ITaskDocument>(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },
        status: {
            type: String,
            enum: ["pending", "completed"],
            default: "pending",
        },
        dueDate: {
            type: Date,
            required: [true, "Due date is required"],
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Task =
    mongoose.models.Task || mongoose.model<ITaskDocument>("Task", TaskSchema, "userTasks");

export default Task;