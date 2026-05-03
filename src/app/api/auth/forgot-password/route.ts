import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { email } = await req.json();

        // 1. Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            // Security: Email exist karti hai ya nahi, ye hacker ko pata na chale
            return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
        }

        // 2. Generate Secure Random Token (32 characters)
        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 Hour valid

        // 3. Save token and expiry to User model
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = resetTokenExpiry;
        await user.save();

        // 4. Configure Nodemailer
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false,
            auth: {
                user: process.env.MAIL_SENDER_USER,
                pass: process.env.MAIL_SENDER_PASS,
            },
        });

        // 5. Create Reset URL (FIXED: Removed /auth from path)
        // Next.js Route Group (auth) URL mein use nahi hota
        const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password/${resetToken}`;

        // 6. Send Email
        await transporter.sendMail({
            from: `"TaskFlow Security" <${process.env.MAIL_SENDER_USER}>`,
            to: user.email,
            subject: "Password Reset Request - TaskFlow",
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 500px; margin: auto; background-color: #ffffff;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h2 style="color: #2563eb; margin: 0;">TaskFlow</h2>
                    </div>
                    <h3 style="color: #1e293b; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px;">Password Reset Request</h3>
                    <p style="color: #475569; line-height: 1.6;">Aapne apne TaskFlow account ka password reset karne ki request ki hai. Naya password set karne ke liye niche diye gaye button par click karein:</p>
                    
                    <div style="text-align: center; margin: 35px 0;">
                        <a href="${resetUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 14px 30px; border-radius: 8px; text-decoration: none; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);">Reset Password</a>
                    </div>
                    
                    <p style="font-size: 13px; color: #64748b; background: #f8fafc; padding: 10px; border-radius: 6px;">
                        <strong>Note:</strong> Ye link sirf 1 ghante ke liye valid hai. Agar aapne ye request nahi ki, toh fikar na karein, aapka password tab tak change nahi hoga jab tak aap link follow nahi karte.
                    </p>
                    
                    <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8;">
                        &copy; ${new Date().getFullYear()} TaskFlow App. All rights reserved.
                    </div>
                </div>
            `,
        });

        return NextResponse.json({ message: "Reset link sent successfully" }, { status: 200 });
    } catch (error) {
        console.error("Forgot Password Error:", error);
        return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
    }
}