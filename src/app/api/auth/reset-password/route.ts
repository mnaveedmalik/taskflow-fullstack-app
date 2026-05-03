import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        await connectDB();

        // Body se data nikalna
        const body = await req.json();
        const { token, password } = body;

        // 1. Validation: Agar password ya token missing ho toh server crash na kare
        if (!password || !token) {
            return NextResponse.json(
                { error: "Password aur Token dono zaroori hain." },
                { status: 400 }
            );
        }

        // 2. User ko dhoondein jiska token match kare aur expiry baki ho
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

        // 3. Naya Password Hash karein (Ab ye crash nahi hoga kyunke humne upar check kar liya hai)
        const hashedPassword = await bcrypt.hash(password, 12);

        // 4. Password update karein aur security tokens clear kar dein
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return NextResponse.json(
            { message: "Password kamyabi se tabdeel ho gaya!" },
            { status: 200 }
        );
    } catch (error: any) {
        // Sirf terminal mein error print karein taake debugging ho sakay
        console.error("Reset Password API Error:", error.message);
        return NextResponse.json(
            { error: "Server mein masla hai, dobara koshish karein." },
            { status: 500 }
        );
    }
}