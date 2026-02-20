import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = nextUrl.pathname === "/login";
      const isOnPublic = nextUrl.pathname === "/";

      console.log("🚀 ~ authorized check:", { 
        isLoggedIn, 
        isOnLogin, 
        isOnPublic, 
        pathname: nextUrl.pathname 
      });

      // If on login page
      if (isOnLogin) {
        if (isLoggedIn) {
          // Redirect logged-in users away from login page
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        // Allow access to login page for non-logged-in users
        return true;
      }

      // Allow public pages
      if (isOnPublic) {
        return true;
      }

      // For all other pages, require authentication
      if (!isLoggedIn) {
        return false; // Will redirect to login page
      }

      // User is logged in and can access the page
      return true;
    },
  },
  providers: [], // Configured in auth.ts
};





// import type { NextAuthConfig } from "next-auth";

// export const authConfig: NextAuthConfig = {
//   pages: {
//     signIn: "/login",
//   },
//   callbacks: {
//     authorized({ auth, request: { nextUrl } }) {
//       const isLoggedIn = !!auth?.user;
//       const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
//       const isOnLogin = nextUrl.pathname === "/login";
//       const isOnPublic = nextUrl.pathname === "/";

//       console.log("🚀 ~ isOnLogin:", isOnLogin)
//       if (isOnLogin) {
//         if (isLoggedIn) {
//           return Response.redirect(new URL("/dashboard", nextUrl));
//         }
//         return true;
//       }

//       if (isOnPublic) {
//         return true;
//       }

//       if (!isLoggedIn) {
//         return false; // Redirect to login
//       }

//       return true;
//     },
//   },
//   providers: [], // Configured in auth.ts
// };