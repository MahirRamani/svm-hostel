import { relations, sql } from "drizzle-orm";
import { pgTable, uuid, varchar, text, timestamp, jsonb, boolean, inet, integer, index, uniqueIndex, date } from "drizzle-orm/pg-core";

// Users Table
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  password: varchar("password", { length: 255 }).notNull(),
  username: varchar("username", { length: 100 }).notNull(),
  role: varchar("role", { length: 50 }).default("viewer").notNull(),
  allowedTabs: jsonb("allowed_tabs").$type<string[]>().default([]).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Login Audit Table
export const loginAudits = pgTable("login_audits", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  ipAddress: inet("ip_address"),
  macAddress: varchar("mac_address", { length: 17 }),
  userAgent: text("user_agent"),
  loginAt: timestamp("login_at").defaultNow().notNull(),
  logoutAt: timestamp("logout_at"),
  sessionId: varchar("session_id", { length: 255 }),
});

// Type exports
// export type User = typeof users.$inferSelect;
// export type NewUser = typeof users.$inferInsert;
// export type LoginAudit = typeof loginAudits.$inferSelect;

// ============================================
// BUILDINGS
// ============================================

export const buildings = pgTable("buildings", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  noOfFloor: integer("no_of_floor").default(1).notNull(),
  note: text("note"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  nameIdx: index("buildings_name_idx").on(table.name),
  isActiveIdx: index("buildings_is_active_idx").on(table.isActive),
}))

// ============================================
// ROOMS
// ============================================

export const rooms = pgTable("rooms", {
  id: uuid("id").defaultRandom().primaryKey(),
  buildingId: uuid("building_id").references(() => buildings.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 50 }).notNull(),
  floor: integer("floor").default(1).notNull(),
  note: text("note"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  buildingIdIdx: index("rooms_building_id_idx").on(table.buildingId),
  floorIdx: index("rooms_floor_idx").on(table.floor),
  buildingRoomIdx: uniqueIndex("rooms_building_room_idx").on(table.buildingId, table.name),
  isActiveIdx: index("rooms_is_active_idx").on(table.isActive),
}))

// ============================================
// BEDS
// ============================================

export const beds = pgTable("beds", {
  id: uuid("id").defaultRandom().primaryKey(),
  roomId: uuid("room_id").references(() => rooms.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 50 }).notNull(),
  note: text("note"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  roomIdIdx: index("beds_room_id_idx").on(table.roomId),
  roomBedIdx: uniqueIndex("beds_room_bed_idx").on(table.roomId, table.name),
  isActiveIdx: index("beds_is_active_idx").on(table.isActive),
}))

// ============================================
// STUDENTS
// ============================================

export const students = pgTable("students", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: varchar("student_id", { length: 50 }).notNull().unique(),
  studentName: jsonb("student_name").$type<{
    firstName: string
    middleName?: string
    surname: string
  }>().notNull(),
  medium: varchar("medium", { length: 50 }),
  class: varchar("class", { length: 50 }),
  dateOfAdmission: date("date_of_admission"),
  dateOfBirth: date("date_of_birth").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  studentIdIdx: uniqueIndex("students_student_id_idx").on(table.studentId),
  classIdx: index("students_class_idx").on(table.class),
  mediumIdx: index("students_medium_idx").on(table.medium),
  dobIdx: index("students_dob_idx").on(table.dateOfBirth),
  isActiveIdx: index("students_is_active_idx").on(table.isActive),
}))

// ============================================
// ROOM ALLOCATIONS (Student <-> Bed mapping)
// ============================================

export const roomAllocations = pgTable("room_allocations", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: uuid("student_id").references(() => students.id, { onDelete: "cascade" }).notNull(),
  bedId: uuid("bed_id").references(() => beds.id, { onDelete: "cascade" }).notNull(),
  checkInDate: date("check_in_date").notNull(),
  checkOutDate: date("check_out_date"),
  isActive: boolean("is_active").default(true).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  studentIdIdx: index("room_allocations_student_id_idx").on(table.studentId),
  bedIdIdx: index("room_allocations_bed_id_idx").on(table.bedId),
  isActiveIdx: index("room_allocations_is_active_idx").on(table.isActive),
  // Ensure one active allocation per bed
  activeBedIdx: uniqueIndex("room_allocations_active_bed_idx")
    .on(table.bedId)
    .where(sql`is_active = true`),
  // Ensure one active allocation per student
  activeStudentIdx: uniqueIndex("room_allocations_active_student_idx")
    .on(table.studentId)
    .where(sql`is_active = true`),
}))

// ============================================
// RELATIONS
// ============================================

export const usersRelations = relations(users, ({ many }) => ({
  loginAudits: many(loginAudits),
}))

export const loginAuditsRelations = relations(loginAudits, ({ one }) => ({
  user: one(users, {
    fields: [loginAudits.userId],
    references: [users.id],
  }),
}))

export const buildingsRelations = relations(buildings, ({ many }) => ({
  rooms: many(rooms),
}))

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  building: one(buildings, {
    fields: [rooms.buildingId],
    references: [buildings.id],
  }),
  beds: many(beds),
}))

export const bedsRelations = relations(beds, ({ one, many }) => ({
  room: one(rooms, {
    fields: [beds.roomId],
    references: [rooms.id],
  }),
  allocations: many(roomAllocations),
}))

export const studentsRelations = relations(students, ({ many }) => ({
  allocations: many(roomAllocations),
}))

export const roomAllocationsRelations = relations(roomAllocations, ({ one }) => ({
  student: one(students, {
    fields: [roomAllocations.studentId],
    references: [students.id],
  }),
  bed: one(beds, {
    fields: [roomAllocations.bedId],
    references: [beds.id],
  }),
}))

// ============================================
// TYPE EXPORTS
// ============================================

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert

export type LoginAudit = typeof loginAudits.$inferSelect
export type NewLoginAudit = typeof loginAudits.$inferInsert

export type Building = typeof buildings.$inferSelect
export type NewBuilding = typeof buildings.$inferInsert

export type Room = typeof rooms.$inferSelect
export type NewRoom = typeof rooms.$inferInsert

export type Bed = typeof beds.$inferSelect
export type NewBed = typeof beds.$inferInsert

export type Student = typeof students.$inferSelect
export type NewStudent = typeof students.$inferInsert

export type RoomAllocation = typeof roomAllocations.$inferSelect
export type NewRoomAllocation = typeof roomAllocations.$inferInsert

// ============================================
// HELPER TYPES
// ============================================

export type StudentName = {
  firstName: string
  middleName?: string
  surname: string
}

// Full student name helper
export const getFullName = (studentName: StudentName): string => {
  const parts = [studentName.firstName]
  if (studentName.middleName) parts.push(studentName.middleName)
  parts.push(studentName.surname)
  return parts.join(" ")
}

// Room with building info
export type RoomWithBuilding = Room & {
  building: Building
}

// Bed with room and building info
export type BedWithDetails = Bed & {
  room: Room & {
    building: Building
  }
}

// Student with current allocation
export type StudentWithAllocation = Student & {
  currentAllocation?: RoomAllocation & {
    bed: BedWithDetails
  }
}