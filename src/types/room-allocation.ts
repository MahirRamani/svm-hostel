import type { Building, Room, Bed, Student, RoomAllocation } from "@/db/schema"

// Re-export Student for use in components
export type { Student }

// Student name type
export type StudentName = {
  firstName: string
  middleName?: string
  surname: string
}

// Breadcrumb type - onClick is OPTIONAL
export interface BreadcrumbItem {
  label: string
  onClick?: () => void | Promise<void>  // Support async
}

// For Buildings View
export interface BuildingWithStats extends Building {
  totalRooms: number
  totalBeds: number
  occupiedBeds: number
}

// For Rooms Grid View - SIMPLIFIED (no building, beds, positions)
export interface RoomWithStats extends Room {
  totalBeds: number
  occupiedBeds: number
}

// For Room Detail View
export interface BedWithStatus extends Bed {
  currentAllocation?: RoomAllocation & {
    student: Student
  }
  isOccupied: boolean
}

// For Student Sidebar
export interface UnassignedStudent extends Student {
  fullName: string
}

// View modes
export type ViewMode = "buildings" | "rooms" | "room-detail"

// Helper to get full name
export function getStudentFullName(studentName: StudentName): string {
  const parts = [studentName.firstName]
  if (studentName.middleName) parts.push(studentName.middleName)
  parts.push(studentName.surname)
  return parts.join(" ")
}

// Helper to get initials
export function getStudentInitials(studentName: StudentName): string {
  const first = studentName.firstName?.charAt(0) || ""
  const last = studentName.surname?.charAt(0) || ""
  return (first + last).toUpperCase()
}




// import { Building, Room, Bed, Student, RoomAllocation, StudentName } from "@/db/schema"

// // For Buildings View
// export interface BuildingWithStats extends Building {
//   totalRooms: number
//   totalBeds: number
//   occupiedBeds: number
// }

// // For Rooms Grid View
// export interface RoomWithStats extends Room {
//   building: Building
//   totalBeds: number
//   occupiedBeds: number
//   beds: BedWithStatus[]
// }

// // For Room Detail View
// export interface BedWithStatus extends Bed {
//   room?: Room
//   currentAllocation?: RoomAllocation & {
//     student: Student
//   }
//   isOccupied: boolean
// }

// // For Student Sidebar
// export interface UnassignedStudent extends Student {
//   fullName: string
// }

// // View modes
// export type ViewMode = "buildings" | "rooms" | "room-detail"

// // Helper to get full name
// export function getStudentFullName(studentName: StudentName): string {
//   const parts = [studentName.firstName]
//   if (studentName.middleName) parts.push(studentName.middleName)
//   parts.push(studentName.surname)
//   return parts.join(" ")
// }

// // Helper to get initials
// export function getStudentInitials(studentName: StudentName): string {
//   let initials = studentName.firstName.charAt(0)
//   if (studentName.middleName) {
//     initials += studentName.middleName.charAt(0)
//   } else {
//     initials += studentName.surname.charAt(0)
//   }
//   return initials.toUpperCase()
// }

// // export interface Student {
// //   id: string
// //   name: string
// //   studentId: string
// //   std: string
// //   medium: string
// //   image: string
// //   inDate?: string
// //   outDate?: string
// // }

// // export interface Room {
// //   id: string
// //   roomNo: string
// //   capacity: number
// //   buildingId: string
// //   floor: number
// //   positions: (Student | null)[]
// //   status: "available" | "full" | "maintenance"
// // }

// // export interface Building {
// //   id: string
// //   name: string
// //   code: string
// //   totalRooms: number
// //   occupiedRooms: number
// //   totalCapacity: number
// //   currentOccupancy: number
// //   floors: number
// //   image?: string
// // }

// // export type ViewMode = "buildings" | "rooms" | "room-detail"

// export interface BreadcrumbItem {
//   label: string
//   href?: string
//   onClick?: () => void
// }