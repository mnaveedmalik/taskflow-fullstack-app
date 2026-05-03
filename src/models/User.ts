import mongoose, { Schema, Document } from "mongoose";

export interface IUserDocument extends Document {
    name: string;
    email: string;
    password: string;
    image?: string;
    role: string;
    // --- New Reset Password Fields ---
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    createdAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"],
        },
        image: {
            type: String,
            default: "",
        },
        role: {
            type: String,
            enum: ["user", "admin", "superadmin"],
            default: "user",
        },
        // --- New Reset Password Schema Fields ---
        resetPasswordToken: {
            type: String,
            default: null,
        },
        resetPasswordExpires: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const User =
    mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);

export default User;