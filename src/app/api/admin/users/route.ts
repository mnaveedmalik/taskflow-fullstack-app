import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getUserFromRequest } from "@/lib/auth";

// Helper function to check if user has admin privileges
const hasAdminAccess = (role: string) => ["admin", "superadmin"].includes(role);

// 1. Fetch All Users
export async function GET(req: Request) {
    try {
        await connectDB();

        // Security Check: Access allowed for Admin and Superadmin
        const requestingUser = await getUserFromRequest(req);

        if (!requestingUser || !hasAdminAccess(requestingUser.role)) {
            return NextResponse.json({ error: "Unauthorized access!" }, { status: 403 });
        }

        // Fetch users and include role field
        const users = await User.find({}).select("name email image role createdAt").sort({ createdAt: -1 });
        return NextResponse.json({ users }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

// 2. Role Update (Make Admin Logic)
export async function PATCH(req: Request) {
    try {
        const { userId, role } = await req.json();
        await connectDB();

        // Security Check
        const requestingUser = await getUserFromRequest(req);
        if (!requestingUser || !hasAdminAccess(requestingUser.role)) {
            return NextResponse.json({ error: "Unauthorized access!" }, { status: 403 });
        }

        // Prevent regular admin from promoting anyone to superadmin
        if (role === "superadmin" && requestingUser.role !== "superadmin") {
            return NextResponse.json({ error: "Only Super Admin can assign Super Admin role!" }, { status: 403 });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { role: role },
            { new: true }
        );

        if (!updatedUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "User role updated successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }
}

// 3. Delete User
export async function DELETE(req: Request) {
    try {
        const { userId } = await req.json();
        await connectDB();

        // Security Check
        const requestingUser = await getUserFromRequest(req);
        if (!requestingUser || !hasAdminAccess(requestingUser.role)) {
            return NextResponse.json({ error: "Unauthorized access!" }, { status: 403 });
        }

        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // --- Hierarchy Protection ---
        // 1. No one can delete a Super Admin
        if (targetUser.role === "superadmin") {
            return NextResponse.json({ error: "Super Admin cannot be deleted!" }, { status: 403 });
        }
        // 2. Regular Admin cannot delete another Admin
        if (targetUser.role === "admin" && requestingUser.role !== "superadmin") {
            return NextResponse.json({ error: "Admins can only be deleted by Super Admin!" }, { status: 403 });
        }

        await User.findByIdAndDelete(userId);
        return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Delete failed" }, { status: 500 });
    }
}