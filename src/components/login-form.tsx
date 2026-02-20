"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Signing in..." : "Sign In"}
    </Button>
  );
}

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsLoading(true);

    try {
      // Fetch MAC address first
      const macResponse = await fetch('/api/get-mac-address');
      let macAddress: string | null = null;
      
      if (macResponse.ok) {
        const macData = await macResponse.json();
        macAddress = macData.macAddress;
      } else {
        console.warn('Could not retrieve MAC address, continuing with login');
      }

      // Add MAC address to formData
      if (macAddress) {
        formData.append('macAddress', macAddress);
      }

      // Proceed with login
      const result = await login(formData);
      
      if (result?.error) {
        setError(result.error);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          type="text"
          placeholder="Enter your username"
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Enter your password"
          required
          disabled={isLoading}
        />
      </div>

      <SubmitButton />
    </form>
  );
}

// "use client";

// import { useState } from "react";
// import { useFormStatus } from "react-dom";
// import { login } from "@/actions/auth";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";

// function SubmitButton() {
//   const { pending } = useFormStatus();

//   return (
//     <Button type="submit" className="w-full" disabled={pending}>
//       {pending ? "Signing in..." : "Sign In"}
//     </Button>
//   );
// }

// export function LoginForm() {
//   const [error, setError] = useState<string | null>(null);

//   async function handleSubmit(formData: FormData) {
//     setError(null);
//     const result = await login(formData);
//     if (result?.error) {
//       setError(result.error);
//     }
//   }

//   return (
//     <form action={handleSubmit} className="space-y-4">
//       {error && (
//         <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
//           {error}
//         </div>
//       )}

//       <div className="space-y-2">
//         <Label htmlFor="username">Username</Label>
//         <Input
//           id="username"
//           name="username"
//           type="text"
//           placeholder="Enter your username"
//           required
//         />
//       </div>

//       <div className="space-y-2">
//         <Label htmlFor="password">Password</Label>
//         <Input
//           id="password"
//           name="password"
//           type="password"
//           placeholder="Enter your password"
//           required
//         />
//       </div>

//       <SubmitButton />
//     </form>
//   );
// }