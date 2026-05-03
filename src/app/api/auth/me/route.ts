import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(request: NextRequest) {
    try {
        await connectDB();

        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        // FIX: Agar token nahi hai, toh 401 ke bajaye 200 bhejien taake console mein RED error na aaye
        if (!token) {
            return NextResponse.json({ authenticated: false }, { status: 200 });
        }

        const decoded = verifyToken(token);
        // Agar token invalid hai tab bhi khamoshi se false bhej dein
        if (!decoded || !decoded.userId) {
            return NextResponse.json({ authenticated: false }, { status: 200 });
        }

        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            return NextResponse.json({ authenticated: false }, { status: 200 });
        }

        // Success Case
        return NextResponse.json({
            authenticated: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                image: user.image || "",
                role: user.role
            }
        }, { status: 200 });

    } catch (error: any) {
        console.error("Auth Me GET Error:", error.message);
        return NextResponse.json({ authenticated: false, error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        const response = NextResponse.json(
            { message: "Logged out successfully" },
            { status: 200 }
        );

        response.cookies.set("token", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            expires: new Date(0),
            path: "/",
        });

        return response;
    } catch (error: any) {
        console.error("Auth Me DELETE Error:", error.message);
        return NextResponse.json({ error: "Logout failed" }, { status: 500 });
    }
}