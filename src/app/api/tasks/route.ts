//Tasks CRUD (GET all & POST new)

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Task from "@/models/Task";
import { getUserFromRequest } from "@/lib/auth";

// GET all tasks for logged-in user
export async function GET(request: NextRequest) {
    try {
        const payload = getUserFromRequest(request);
        if (!payload) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        const tasks = await Task.find({ user: payload.userId }).sort({
            createdAt: -1,
        });

        return NextResponse.json({ tasks });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}

// POST create new task
export async function POST(request: NextRequest) {
    try {
        const payload = getUserFromRequest(request);
        if (!payload) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        const { title, description, priority, dueDate } = await request.json();

        if (!title || !dueDate) {
            return NextResponse.json(
                { error: "Title and due date are required" },
                { status: 400 }
            );
        }

        const task = await Task.create({
            title,
            description: description || "",
            priority: priority || "medium",
            dueDate: new Date(dueDate),
            user: payload.userId,
        });

        return NextResponse.json({ task }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}