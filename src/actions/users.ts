"use server";

import { db } from "@/db";
import { users, loginAudits } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { DEFAULT_TABS_BY_ROLE } from "@/lib/tab-registry";

// Create user
export async function createUser(data: {
  password: string;
  username: string;
  role: string;
  allowedTabs?: string[];
}) {
  const hashedPassword = await hash(data.password, 12);
  const allowedTabs = data.allowedTabs || DEFAULT_TABS_BY_ROLE[data.role] || [];

  const [newUser] = await db
    .insert(users)
    .values({
      password: hashedPassword,
      username: data.username,
      role: data.role,
      allowedTabs: allowedTabs,
    })
    .returning();

  revalidatePath("/settings/users");
  return newUser;
}

// Update user tabs
export async function updateUserTabs(userId: string, allowedTabs: string[]) {
  const [updatedUser] = await db
    .update(users)
    .set({ 
      allowedTabs, 
      updatedAt: new Date() 
    })
    .where(eq(users.id, userId))
    .returning();

  revalidatePath("/settings/users");
  return updatedUser;
}

// Get user by ID
export async function getUserById(userId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user;
}

// Get all users
export async function getAllUsers() {
  return await db.select().from(users).orderBy(users.createdAt);
}

// Get login audits for user
export async function getUserLoginAudits(userId: string) {
  return await db
    .select()
    .from(loginAudits)
    .where(eq(loginAudits.userId, userId))
    .orderBy(loginAudits.loginAt);
}

// Get all login audits
export async function getAllLoginAudits() {
  return await db
    .select({
      id: loginAudits.id,
      userId: loginAudits.userId,
      username: users.username,
      ipAddress: loginAudits.ipAddress,
      macAddress: loginAudits.macAddress,
      userAgent: loginAudits.userAgent,
      loginAt: loginAudits.loginAt,
      logoutAt: loginAudits.logoutAt,
    })
    .from(loginAudits)
    .leftJoin(users, eq(loginAudits.userId, users.id))
    .orderBy(loginAudits.loginAt);
}

// Deactivate user
export async function deactivateUser(userId: string) {
  const [user] = await db
    .update(users)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();

  revalidatePath("/settings/users");
  return user;
}