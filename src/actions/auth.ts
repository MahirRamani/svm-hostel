// actions/auth.ts
"use server";

import { signIn, signOut } from "@/auth/auth";
import { AuthError } from "next-auth";

export async function login(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const macAddress = formData.get("macAddress") as string | null;

  try {
    await signIn("credentials", {
      username,
      password,
      macAddress, // Pass MAC address to NextAuth
      // redirect: false,
      redirectTo: "/room-allocation",
    });

    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid username or password" };
        default:
          return { error: "Something went wrong" };
      }
    }
    throw error;
  }
}


// "use server";

// import { signIn, signOut } from "@/auth/auth";
// import { AuthError } from "next-auth";

// export async function login(formData: FormData) {
//   try {
//     await signIn("credentials", {
//       username: formData.get("username") as string,
//       password: formData.get("password") as string,
//       redirectTo: "/dashboard",
//     });
//   } catch (error) {
//     if (error instanceof AuthError) {
//       switch (error.type) {
//         case "CredentialsSignin":
//           return { error: "Invalid credentials" };
//         default:
//           return { error: "Something went wrong" };
//       }
//     }
//     throw error;
//   }
// }

export async function logout() {
  await signOut({ redirectTo: "/login" });
}