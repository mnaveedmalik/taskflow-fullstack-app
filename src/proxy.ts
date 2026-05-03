import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const path = request.nextUrl.pathname;

    // 1. Public Pages List 
    const isPublicPage =
        path === "/login" ||
        path === "/signup" ||
        path.startsWith("/forgot-password") ||
        path.startsWith("/reset-password");
    if (!token && !isPublicPage) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    //if token available and user want to signUp/login form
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