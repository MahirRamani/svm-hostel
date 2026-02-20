import { auth } from "@/auth/auth"
import { redirect } from "next/navigation"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  return (
    <SidebarProvider>
      <AppSidebar allowedTabs={session.user.allowedTabs} />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  )
}


// import { Sidebar } from "@/components/sidebar";
// import { auth } from "@/auth/auth";
// import { redirect } from "next/navigation";

// export default async function ProtectedLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const session = await auth();

//   if (!session) {
//     redirect("/login");
//   }

//   return (
//     <div className="flex h-screen">
//       <Sidebar />
//       <main className="flex-1 overflow-y-auto bg-gray-50">
//         {children}
//       </main>
//     </div>
//   );
// }