import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const path = request.nextUrl.pathname;

    // 1. Public Pages List (Yahan se '/auth' hata diya gaya hai)
    const isPublicPage =
        path === "/login" ||
        path === "/signup" ||
        path.startsWith("/forgot-password") ||
        path.startsWith("/reset-password");

    // 2. Agar token NAHI hai aur user PRIVATE page (Dashboard etc) par jana chahe
    if (!token && !isPublicPage) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // 3. Agar token HAI aur user Login/Signup par jana chahe toh Dashboard bhej dein
    if (token && (path === "/login" || path === "/signup")) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Static files aur API ko exclude karein taake 401 error na aaye
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};