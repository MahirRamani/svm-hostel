"use server"

import { db } from "@/db"
import { buildings, rooms, beds, students, roomAllocations } from "@/db/schema"
import { eq, and, isNull, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"

// Get all buildings with stats
export async function getBuildingsWithStats() {
  const result = await db
    .select({
      building: buildings,
      totalRooms: sql<number>`count(distinct ${rooms.id})`,
      totalBeds: sql<number>`count(distinct ${beds.id})`,
      occupiedBeds: sql<number>`count(distinct case when ${roomAllocations.isActive} = true then ${beds.id} end)`,
    })
    .from(buildings)
    .leftJoin(rooms, eq(rooms.buildingId, buildings.id))
    .leftJoin(beds, eq(beds.roomId, rooms.id))
    .leftJoin(
      roomAllocations,
      and(eq(roomAllocations.bedId, beds.id), eq(roomAllocations.isActive, true))
    )
    .where(eq(buildings.isActive, true))
    .groupBy(buildings.id)

  return result.map((r) => ({
    ...r.building,
    totalRooms: Number(r.totalRooms),
    totalBeds: Number(r.totalBeds),
    occupiedBeds: Number(r.occupiedBeds),
  }))
}

// Get rooms for a building with stats
export async function getRoomsForBuilding(buildingId: string) {
  const result = await db
    .select({
      room: rooms,
      totalBeds: sql<number>`count(distinct ${beds.id})`,
      occupiedBeds: sql<number>`count(distinct case when ${roomAllocations.isActive} = true then ${beds.id} end)`,
    })
    .from(rooms)
    .leftJoin(beds, eq(beds.roomId, rooms.id))
    .leftJoin(
      roomAllocations,
      and(eq(roomAllocations.bedId, beds.id), eq(roomAllocations.isActive, true))
    )
    .where(and(eq(rooms.buildingId, buildingId), eq(rooms.isActive, true)))
    .groupBy(rooms.id)
    .orderBy(rooms.floor, rooms.name)

  return result.map((r) => ({
    ...r.room,
    totalBeds: Number(r.totalBeds),
    occupiedBeds: Number(r.occupiedBeds),
  }))
}

// Get beds for a room with allocation status
export async function getBedsForRoom(roomId: string) {
  const result = await db
    .select({
      bed: beds,
      allocation: roomAllocations,
      student: students,
    })
    .from(beds)
    .leftJoin(
      roomAllocations,
      and(eq(roomAllocations.bedId, beds.id), eq(roomAllocations.isActive, true))
    )
    .leftJoin(students, eq(students.id, roomAllocations.studentId))
    .where(and(eq(beds.roomId, roomId), eq(beds.isActive, true)))
    .orderBy(beds.name)

  return result.map((r) => ({
    ...r.bed,
    currentAllocation: r.allocation
      ? {
          ...r.allocation,
          student: r.student!,
        }
      : undefined,
    isOccupied: !!r.allocation,
  }))
}

// Get unassigned students
export async function getUnassignedStudents() {
  const assignedStudentIds = db
    .select({ studentId: roomAllocations.studentId })
    .from(roomAllocations)
    .where(eq(roomAllocations.isActive, true))

  const result = await db
    .select()
    .from(students)
    .where(
      and(
        eq(students.isActive, true),
        sql`${students.id} NOT IN (${assignedStudentIds})`
      )
    )
    .orderBy(students.studentId)

  return result.map((s) => ({
    ...s,
    fullName: [
      s.studentName.firstName,
      s.studentName.middleName,
      s.studentName.surname,
    ]
      .filter(Boolean)
      .join(" "),
  }))
}

// Assign student to bed
export async function assignStudentToBed(studentId: string, bedId: string) {
  // Check if bed is already occupied
  const existingAllocation = await db
    .select()
    .from(roomAllocations)
    .where(and(eq(roomAllocations.bedId, bedId), eq(roomAllocations.isActive, true)))
    .limit(1)

  if (existingAllocation.length > 0) {
    throw new Error("Bed is already occupied")
  }

  // Check if student already has an allocation
  const studentAllocation = await db
    .select()
    .from(roomAllocations)
    .where(
      and(eq(roomAllocations.studentId, studentId), eq(roomAllocations.isActive, true))
    )
    .limit(1)

  if (studentAllocation.length > 0) {
    throw new Error("Student already has a bed assigned")
  }

  // Create new allocation
  const [allocation] = await db
    .insert(roomAllocations)
    .values({
      studentId,
      bedId,
      checkInDate: new Date().toISOString().split("T")[0],
      isActive: true,
    })
    .returning()

  revalidatePath("/room-allocation")
  return allocation
}

// Remove student from bed
export async function removeStudentFromBed(allocationId: string) {
  const [allocation] = await db
    .update(roomAllocations)
    .set({
      isActive: false,
      checkOutDate: new Date().toISOString().split("T")[0],
      updatedAt: new Date(),
    })
    .where(eq(roomAllocations.id, allocationId))
    .returning()

  revalidatePath("/room-allocation")
  return allocation
}

// Add building
export async function addBuilding(data: { name: string; noOfFloor: number; note?: string }) {
  const [building] = await db.insert(buildings).values(data).returning()
  revalidatePath("/room-allocation")
  return building
}

// Add room
export async function addRoom(data: {
  buildingId: string
  name: string
  floor: number
  note?: string
}) {
  const [room] = await db.insert(rooms).values(data).returning()
  revalidatePath("/room-allocation")
  return room
}

// Add bed
export async function addBed(data: { roomId: string; name: string; note?: string }) {
  const [bed] = await db.insert(beds).values(data).returning()
  revalidatePath("/room-allocation")
  return bed
}