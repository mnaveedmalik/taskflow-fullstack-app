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


        if (!token) {
            return NextResponse.json({ authenticated: false }, { status: 200 });
        }

        const decoded = verifyToken(token);
        // if token invalid then give false silently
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
        console.error("Error in auth delete :", error.message);
        return NextResponse.json({ error: "Logout failed" }, { status: 500 });
    }
}