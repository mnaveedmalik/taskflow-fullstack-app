import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET!;
//Add playload roles so that security checks become easy
export interface TokenPayload {
    userId: string;
    email: string;
    role: string; // Naya field add kiya
}
export function createToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as TokenPayload;
    } catch {
        return null;
    }
}

export function getTokenFromRequest(request: NextRequest | Request): string | null {
    // Check if it's NextRequest (for cookies) or standard Request
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.substring(7);
    }

    // NextRequest has .cookies, standard Request might not in all environments
    if ('cookies' in request) {
        const cookieToken = (request as NextRequest).cookies.get("token")?.value;
        if (cookieToken) return cookieToken;
    }

    return null;
}

export function getUserFromRequest(request: NextRequest | Request): TokenPayload | null {
    const token = getTokenFromRequest(request);
    if (!token) return null;
    return verifyToken(token);
}