// proxy.ts
import { auth } from "@/auth/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getTabByHref } from "@/lib/tab-registry";

export default auth(async (req: NextRequest) => {
  const { nextUrl } = req;
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const user = session?.user;

  console.log("🚀 ~ Proxy:", {
    pathname: nextUrl.pathname,
    isLoggedIn,
    username: user?.username,
    allowedTabs: user?.allowedTabs,
  });

  // Public routes
  const publicRoutes = ["/", "/login"];
  const isPublicRoute = publicRoutes.includes(nextUrl.pathname);

  // Redirect logged-in users away from login page
  if (isLoggedIn && nextUrl.pathname === "/login") {
    console.log("✅ Redirecting logged-in user from /login to /dashboard");
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Allow access to public routes
  if (isPublicRoute) {
    console.log("✅ Allowing access to public route:", nextUrl.pathname);
    return NextResponse.next();
  }

  // Protected routes - require authentication
  if (!isLoggedIn) {
    console.log("❌ User not logged in, redirecting to /login");
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check tab access for logged-in users
  const tab = getTabByHref(nextUrl.pathname);
  
  console.log("🔍 Tab check:", {
    pathname: nextUrl.pathname,
    tab: tab?.id,
    hasTab: !!tab,
  });

  if (tab && user?.allowedTabs) {
    const hasAccess = user.allowedTabs.includes(tab.id);
    
    console.log("🔐 Access check:", {
      tabId: tab.id,
      userTabs: user.allowedTabs,
      hasAccess,
    });

    if (!hasAccess) {
      console.log("❌ User doesn't have access to tab:", tab.id);
      return NextResponse.redirect(new URL("/unauthorized", nextUrl));
    }
  }

  console.log("✅ Access granted to:", nextUrl.pathname);
  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};