// auth/auth.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "@/db";
import { users, loginAudits } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
        macAddress: { label: "MAC Address", type: "text" }, // Add this
      },
      async authorize(credentials, request) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const username = credentials.username as string;
        const password = credentials.password as string;
        const macAddress = credentials.macAddress as string | null;

        const [user] = await db
          .select()
          .from(users)
          .where(and(eq(users.username, username), eq(users.isActive, true)))
          .limit(1);

        if (!user || !user.isActive) {
          return null;
        }

        const isPasswordValid = await compare(password, user.password);

        if (!isPasswordValid) {
          return null;
        }

        // Get IP and User Agent from request headers
        const forwarded = request.headers.get("x-forwarded-for");
        const ip = forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip") || "unknown";
        const userAgent = request.headers.get("user-agent") || "unknown";

        // Log the login with MAC address
        await db.insert(loginAudits).values({
          userId: user.id,
          ipAddress: ip,
          userAgent: userAgent,
          macAddress: macAddress || null, // Save MAC address
        });

        console.log("✅ User authorized:", {
          id: user.id,
          username: user.username,
          role: user.role,
          allowedTabs: user.allowedTabs,
          macAddress: macAddress,
          ip: ip,
        });

        return {
          id: user.id,
          username: user.username,
          role: user.role,
          allowedTabs: user.allowedTabs,
        };
      },
    }),
  ],
  callbacks: {
    // Keep the authorized callback from authConfig
    ...authConfig.callbacks,
    // Override with JWT and session callbacks
    async jwt({ token, user }) {
      if (user) {
        console.log("🔑 JWT callback - User:", user);
        token.id = user.id as string;
        token.username = user.username;
        token.role = user.role;
        token.allowedTabs = user.allowedTabs;
      }
      console.log("🔑 JWT callback - Token:", token);
      return token;
    },
    async session({ session, token }) {
      console.log("📦 Session callback - Token:", token);
      if (session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string;
        session.user.role = token.role as string;
        session.user.allowedTabs = token.allowedTabs as string[];
      }
      console.log("📦 Session callback - Final session:", session);
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name: "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
});

export const { GET, POST } = handlers;

// import NextAuth from "next-auth";
// import Credentials from "next-auth/providers/credentials";
// import { compare } from "bcryptjs";
// import { db } from "@/db";
// import { users, loginAudits } from "@/db/schema";
// import { eq, and } from "drizzle-orm";

// export const { handlers, signIn, signOut, auth } = NextAuth({
//   providers: [
//     Credentials({
//       name: "credentials",
//       credentials: {
//         username: { label: "Username", type: "text" },
//         password: { label: "Password", type: "password" },
//       },
//       async authorize(credentials, request) {
//         if (!credentials?.username || !credentials?.password) {
//           return null;
//         }

//         const username = credentials.username as string;
//         const password = credentials.password as string;

//         const [user] = await db
//           .select()
//           .from(users)
//           .where(and(eq(users.username, username), eq(users.isActive, true)))
//           .limit(1);

//         if (!user || !user.isActive) {
//           return null;
//         }

//         const isPasswordValid = await compare(password, user.password);

//         if (!isPasswordValid) {
//           return null;
//         }

//         // Get IP and User Agent from request headers
//         const forwarded = request.headers.get("x-forwarded-for");
//         const ip = forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip") || "unknown";
//         const userAgent = request.headers.get("user-agent") || "unknown";

//         // Log the login
//         await db.insert(loginAudits).values({
//           userId: user.id,
//           ipAddress: ip,
//           userAgent: userAgent,
//           macAddress: null, // MAC address can't be obtained server-side
//         });

//         return {
//           id: user.id,
//           username: user.username,
//           role: user.role,
//           allowedTabs: user.allowedTabs,
//         };
//       },
//     }),
//   ],
//   callbacks: {
//     async jwt({ token, user }) {
//       if (user) {
//         token.id = user.id as string;
//         token.username = user.username;
//         token.role = user.role;
//         token.allowedTabs = user.allowedTabs;
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       if (session.user) {
//         session.user.id = token.id as string;
//         session.user.username = token.username as string;
//         session.user.role = token.role as string;
//         session.user.allowedTabs = token.allowedTabs as string[];
//       }
//       return session;
//     },
//   },
//   pages: {
//     signIn: "/login",
//   },
//   session: {
//     strategy: "jwt",
//     maxAge: 0, // Session expires when browser closes
//   },
//   cookies: {
//     sessionToken: {
//       name: "next-auth.session-token",
//       options: {
//         httpOnly: true,
//         sameSite: "lax",
//         path: "/",
//         secure: process.env.NODE_ENV === "production",
//         // No maxAge = session cookie (expires on browser close)
//       },
//     },
//   },
// });

// export const { GET, POST } = handlers;