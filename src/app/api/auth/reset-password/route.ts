import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        await connectDB();

        //remove from body
        const body = await req.json();
        const { token, password } = body;

        // 1. Validation
        if (!password || !token) {
            return NextResponse.json(
                { error: "Password aur Token dono zaroori hain." },
                { status: 400 }
            );
        }

        //Search user whoose token is expired
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return NextResponse.json(
                { error: "Token ghalat hai ya expire ho chuka hai." },
                { status: 400 }
            );
        }


        const hashedPassword = await bcrypt.hash(password, 12);

        // 4. Password update and clear security tokens
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return NextResponse.json(
            { message: "Password kamyabi se tabdeel ho gaya!" },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Reset Password API Error:", error.message);
        return NextResponse.json(
            { error: "Server mein masla hai, dobara koshish karein." },
            { status: 500 }
        );
    }
}