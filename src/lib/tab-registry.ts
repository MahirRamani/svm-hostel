import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarCheck,
  Briefcase,
  Bed,
  Cake,
  RefreshCw,
  BarChart3,
  Settings,
  LucideIcon,
} from "lucide-react";

export interface TabConfig {
  id: string;
  name: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

export const TAB_REGISTRY: TabConfig[] = [
  // {
  //   id: "dashboard",
  //   name: "Dashboard",
  //   href: "/dashboard",
  //   icon: LayoutDashboard,
  //   description: "Overview and statistics",
  // },
  {
    id: "register-students",
    name: "Student Registration",
    href: "/register-students",
    icon: Users,
    description: "Register new students",
  },
  {
    id: "student-profiles",
    name: "Student Profiles",
    href: "/student-profiles",
    icon: UserCheck,
    description: "View and manage student profiles",
  },
  {
    id: "attendance",
    name: "Attendance",
    href: "/attendance",
    icon: CalendarCheck,
    description: "Track student attendance",
  },
  {
    id: "departments",
    name: "Departments",
    href: "/departments",
    icon: Briefcase,
    description: "Manage departments",
  },
  {
    id: "room-allocation",
    name: "Room Allocation",
    href: "/room-allocation",
    icon: Bed,
    description: "Allocate rooms to students",
  },
  {
    id: "birthdays",
    name: "Birthdays",
    href: "/birthdays",
    icon: Cake,
    description: "View upcoming birthdays",
  },
  {
    id: "id-conversion",
    name: "ID Conversion",
    href: "/id-conversion",
    icon: RefreshCw,
    description: "Convert student IDs",
  },
  {
    id: "reports",
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
    description: "Generate reports",
  },
  {
    id: "settings",
    name: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Application settings",
  },
];

// Get all tab IDs
export const ALL_TAB_IDS = TAB_REGISTRY.map((tab) => tab.id);

// Default tabs by role
export const DEFAULT_TABS_BY_ROLE: Record<string, string[]> = {
  admin: ALL_TAB_IDS,
  staff: [
    "dashboard",
    "register-students",
    "student-profiles",
    "attendance",
    "room-allocation",
    "birthdays",
  ],
  viewer: ["dashboard", "student-profiles", "birthdays"],
};

// Get tabs for user
export function getTabsForUser(allowedTabIds: string[]): TabConfig[] {
  return TAB_REGISTRY.filter((tab) => allowedTabIds.includes(tab.id));
}

// Check if user has access to a tab
export function hasTabAccess(allowedTabIds: string[], tabId: string): boolean {
  return allowedTabIds.includes(tabId);
}

// Get tab by href
export function getTabByHref(href: string): TabConfig | undefined {
  return TAB_REGISTRY.find((tab) => tab.href === href);
}