import { LoginForm } from "@/components/login-form";
import { auth } from "@/auth/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-lg rounded-lg p-8">
          <h1 className="text-2xl font-bold text-center mb-6">
            Hostel Management System
          </h1>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}