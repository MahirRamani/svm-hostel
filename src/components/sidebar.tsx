"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { getTabsForUser } from "@/lib/tab-registry";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  console.log("🎨 Sidebar - Full session:", JSON.stringify(session, null, 2));
  console.log("🎨 Sidebar - User:", session?.user);
  console.log("🎨 Sidebar - AllowedTabs:", session?.user?.allowedTabs);

  const allowedTabs = session?.user?.allowedTabs || [];
  console.log("🚀 ~ Sidebar ~ allowedTabs:", allowedTabs)
  const userTabs = getTabsForUser(allowedTabs);

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-gray-900 text-white transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        {!collapsed && (
          <h1 className="text-xl font-bold">Hostel MS</h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded hover:bg-gray-700"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {userTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;

            return (
              <li key={tab.id}>
                <Link
                  href={tab.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  )}
                  title={collapsed ? tab.name : undefined}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  {!collapsed && <span>{tab.name}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-700">
        {!collapsed && session?.user && (
          <div className="mb-3">
            <p className="text-sm font-medium truncate">{session.user.name}</p>
            <p className="text-xs text-gray-400 truncate">{session.user.email}</p>
            <p className="text-xs text-gray-500 capitalize">{session.user.role}</p>
          </div>
        )}
        <form action={logout}>
          <Button
            type="submit"
            variant="ghost"
            className={cn(
              "w-full text-gray-300 hover:text-white hover:bg-gray-800",
              collapsed ? "px-2" : "justify-start"
            )}
          >
            <LogOut size={20} />
            {!collapsed && <span className="ml-2">Logout</span>}
          </Button>
        </form>
      </div>
    </aside>
  );
}