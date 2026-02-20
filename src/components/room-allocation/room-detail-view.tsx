"use client"

import { useState, useCallback } from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  pointerWithin,
  MeasuringStrategy,
} from "@dnd-kit/core"
import { createPortal } from "react-dom"
import { 
  BedWithStatus, 
  BuildingWithStats, 
  RoomWithStats, 
  UnassignedStudent,
  getStudentFullName,
} from "@/types/room-allocation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Users, ChevronLeft, ChevronRight } from "lucide-react"
import { DraggableStudentCard } from "./draggable-student-card"
import { DroppableSlot } from "./droppable-slot"
import { StudentCard } from "./student-card"
import { cn } from "@/lib/utils"

interface RoomDetailViewProps {
  building: BuildingWithStats
  room: RoomWithStats
  beds: BedWithStatus[]
  unassignedStudents: UnassignedStudent[]
  onAssignStudent: (bedId: string, student: UnassignedStudent) => void
  onRemoveStudent: (allocationId: string, student: UnassignedStudent) => void
  isPending?: boolean
}

export function RoomDetailView({
  building,
  room,
  beds,
  unassignedStudents,
  onAssignStudent,
  onRemoveStudent,
  isPending,
}: RoomDetailViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeStudent, setActiveStudent] = useState<UnassignedStudent | null>(null)
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const filteredStudents = unassignedStudents.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const occupiedBeds = beds.filter((b) => b.isOccupied).length
  const totalBeds = beds.length

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event
    const studentData = active.data.current?.student as UnassignedStudent | undefined
    
    if (studentData) {
      setActiveStudent(studentData)
    }
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    
    setActiveStudent(null)

    if (!over) return

    const overId = over.id.toString()

    if (!overId.startsWith("slot-")) return

    const studentData = active.data.current?.student as UnassignedStudent | undefined
    if (!studentData) return

    // Parse slot ID: "slot-{bedId}"
    const bedId = overId.replace("slot-", "")
    
    // Find the bed and check if it's empty
    const bed = beds.find((b) => b.id === bedId)
    if (bed && !bed.isOccupied) {
      onAssignStudent(bedId, studentData)
    }
  }, [beds, onAssignStudent])

  const handleDragCancel = useCallback(() => {
    setActiveStudent(null)
  }, [])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      measuring={{
        droppable: {
          strategy: MeasuringStrategy.Always,
        },
      }}
    >
      <div className="h-full flex overflow-hidden">
        {/* Students Panel */}
        <div
          className={cn(
            "flex-shrink-0 bg-background border-r flex flex-col transition-all duration-300 relative z-10",
            isPanelCollapsed ? "w-12" : "w-80"
          )}
        >
          {isPanelCollapsed ? (
            <div className="flex flex-col items-center py-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsPanelCollapsed(false)}
                className="mb-2"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <div 
                className="text-sm font-medium text-muted-foreground"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                Students ({unassignedStudents.length})
              </div>
            </div>
          ) : (
            <>
              {/* Panel Header */}
              <div className="p-3 border-b flex-shrink-0 bg-background">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="font-medium text-sm">Unassigned</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant="secondary" className="text-xs">
                      {unassignedStudents.length}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setIsPanelCollapsed(true)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    className="pl-8 h-8 text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Student List */}
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {filteredStudents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <Users className="h-6 w-6 mb-2 opacity-50" />
                    <p className="text-xs">
                      {searchTerm ? "No results" : "All assigned"}
                    </p>
                  </div>
                ) : (
                  filteredStudents.map((student) => (
                    <DraggableStudentCard key={student.id} student={student} />
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Room Grid Area */}
        <div className="flex-1 overflow-auto p-6 bg-muted/30">
          {/* Room Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold">Room {room.name}</h2>
              <p className="text-sm text-muted-foreground">
                {building.name} • Floor {room.floor}
              </p>
            </div>
            <Badge variant="outline" className="text-sm">
              {occupiedBeds}/{totalBeds} Beds
            </Badge>
          </div>

          {/* Beds Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {beds.map((bed) => (
              <div key={bed.id}>
                {bed.isOccupied && bed.currentAllocation ? (
                  <StudentCard
                    student={bed.currentAllocation.student}
                    bedName={bed.name}
                    onRemove={() => {
                      const student = bed.currentAllocation!.student
                      const unassignedStudent: UnassignedStudent = {
                        ...student,
                        fullName: getStudentFullName(student.studentName),
                      }
                      onRemoveStudent(bed.currentAllocation!.id, unassignedStudent)
                    }}
                  />
                ) : (
                  <DroppableSlot bedId={bed.id} bedName={bed.name} />
                )}
              </div>
            ))}
          </div>

          {beds.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No beds in this room. Add beds using the button above.</p>
            </div>
          )}
        </div>
      </div>

      {/* Drag Overlay */}
      {typeof document !== "undefined" &&
        createPortal(
          <DragOverlay dropAnimation={null}>
            {activeStudent ? (
              <DraggableStudentCard student={activeStudent} isDragging />
            ) : null}
          </DragOverlay>,
          document.body
        )}
    </DndContext>
  )
}

// "use client"

// import { useState, useCallback } from "react"
// import {
//   DndContext,
//   DragOverlay,
//   PointerSensor,
//   useSensor,
//   useSensors,
//   DragStartEvent,
//   DragEndEvent,
//   DragCancelEvent,
//   pointerWithin,
//   MeasuringStrategy,
// } from "@dnd-kit/core"
// import { createPortal } from "react-dom"
// import { BedWithStatus, BuildingWithStats, RoomWithStats, Student, UnassignedStudent } from "@/types/room-allocation"
// import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge"
// import { Input } from "@/components/ui/input"
// import { Search, Users, ChevronLeft, ChevronRight } from "lucide-react"
// import { DraggableStudentCard } from "./draggable-student-card"
// import { DroppableSlot } from "./droppable-slot"
// import { StudentCard } from "./student-card"
// import { cn } from "@/lib/utils"

// // interface RoomDetailViewProps {
// //   building: Building
// //   room: Room
// //   unassignedStudents: Student[]
// //   onAssignStudent: (roomId: string, position: number, student: Student) => void
// //   onRemoveStudent: (roomId: string, position: number) => void
// // }

// // Update interface
// interface RoomDetailViewProps {
//   building: BuildingWithStats
//   room: RoomWithStats
//   beds: BedWithStatus[]
//   unassignedStudents: UnassignedStudent[]
//   onAssignStudent: (bedId: string, student: UnassignedStudent) => void
//   onRemoveStudent: (allocationId: string, student: UnassignedStudent) => void
//   isPending?: boolean
// }

// export function RoomDetailView({
//   building,
//   room,
//   unassignedStudents,
//   onAssignStudent,
//   onRemoveStudent,
// }: RoomDetailViewProps) {
//   const [searchTerm, setSearchTerm] = useState("")
//   const [activeStudent, setActiveStudent] = useState<Student | null>(null)
//   const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)

//   // Configure sensor with distance constraint
//   const sensors = useSensors(
//     useSensor(PointerSensor, {
//       activationConstraint: {
//         distance: 8,
//       },
//     })
//   )

//   const filteredStudents = unassignedStudents.filter(
//     (s) =>
//       s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
//   )

//   const occupancy = room.positions.filter((p) => p !== null).length

//   const handleDragStart = useCallback((event: DragStartEvent) => {
//     const { active } = event
//     const studentData = active.data.current?.student as Student | undefined
    
//     if (studentData) {
//       setActiveStudent(studentData)
//     }
//   }, [])

//   const handleDragEnd = useCallback((event: DragEndEvent) => {
//     const { active, over } = event
    
//     // Always reset active student first
//     setActiveStudent(null)

//     // IMPORTANT: If 'over' is null, user dropped outside any droppable
//     // With pointerWithin, 'over' is only set when pointer is inside a droppable
//     if (!over) {
//       console.log("Dropped outside - no action taken")
//       return
//     }

//     const overId = over.id.toString()

//     // Double-check: Only process if dropped on a valid slot
//     if (!overId.startsWith("slot-")) {
//       console.log("Not a valid slot - no action taken")
//       return
//     }

//     // Get student from active data
//     const studentData = active.data.current?.student as Student | undefined
//     if (!studentData) {
//       console.log("No student data - no action taken")
//       return
//     }

//     // Parse slot ID: "slot-{roomId}-{position}"
//     const parts = overId.split("-")
//     const position = parseInt(parts[parts.length - 1])
//     const targetRoomId = parts.slice(1, -1).join("-")

//     // Validate: correct room and empty slot
//     if (targetRoomId === room.id && room.positions[position] === null) {
//       console.log(`Assigning ${studentData.name} to bed ${position + 1}`)
//       onAssignStudent(room.id, position, studentData)
//     } else {
//       console.log("Slot occupied or wrong room - no action taken")
//     }
//   }, [room.id, room.positions, onAssignStudent])

//   const handleDragCancel = useCallback(() => {
//     console.log("Drag cancelled")
//     setActiveStudent(null)
//   }, [])

//   return (
//     <DndContext
//       sensors={sensors}
//       collisionDetection={pointerWithin}
//       onDragStart={handleDragStart}
//       onDragEnd={handleDragEnd}
//       onDragCancel={handleDragCancel}
//       measuring={{
//         droppable: {
//           strategy: MeasuringStrategy.Always,
//         },
//       }}
//     >
//       <div className="h-full flex overflow-hidden">
//         {/* Students Panel */}
//         <div
//           className={cn(
//             "flex-shrink-0 bg-background border-r flex flex-col transition-all duration-300 relative z-10",
//             isPanelCollapsed ? "w-12" : "w-80"
//           )}
//         >
//           {isPanelCollapsed ? (
//             <div className="flex flex-col items-center py-4">
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => setIsPanelCollapsed(false)}
//                 className="mb-2"
//               >
//                 <ChevronRight className="h-4 w-4" />
//               </Button>
//               <div 
//                 className="text-sm font-medium text-muted-foreground"
//                 style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
//               >
//                 Students ({unassignedStudents.length})
//               </div>
//             </div>
//           ) : (
//             <>
//               {/* Panel Header */}
//               <div className="p-3 border-b flex-shrink-0 bg-background">
//                 <div className="flex items-center justify-between mb-2">
//                   <div className="flex items-center gap-2">
//                     <Users className="h-4 w-4" />
//                     <span className="font-medium text-sm">Unassigned</span>
//                   </div>
//                   <div className="flex items-center gap-1">
//                     <Badge variant="secondary" className="text-xs">
//                       {unassignedStudents.length}
//                     </Badge>
//                     <Button
//                       variant="ghost"
//                       size="icon"
//                       className="h-7 w-7"
//                       onClick={() => setIsPanelCollapsed(true)}
//                     >
//                       <ChevronLeft className="h-4 w-4" />
//                     </Button>
//                   </div>
//                 </div>
//                 <div className="relative">
//                   <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
//                   <Input
//                     placeholder="Search..."
//                     className="pl-8 h-8 text-sm"
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                   />
//                 </div>
//               </div>

//               {/* Student List */}
//               <div className="flex-1 overflow-y-auto p-2 space-y-2">
//                 {filteredStudents.length === 0 ? (
//                   <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
//                     <Users className="h-6 w-6 mb-2 opacity-50" />
//                     <p className="text-xs">
//                       {searchTerm ? "No results" : "All assigned"}
//                     </p>
//                   </div>
//                 ) : (
//                   filteredStudents.map((student) => (
//                     <DraggableStudentCard key={student.id} student={student} />
//                   ))
//                 )}
//               </div>
//             </>
//           )}
//         </div>

//         {/* Room Grid Area */}
//         <div className="flex-1 overflow-auto p-6 bg-muted/30">
//           {/* Room Header */}
//           <div className="flex items-center justify-between mb-6">
//             <div>
//               <h2 className="text-xl font-bold">Room {room.roomNo}</h2>
//               <p className="text-sm text-muted-foreground">
//                 {building.code} • Floor {room.floor}
//               </p>
//             </div>
//             <Badge variant="outline" className="text-sm">
//               {occupancy}/{room.capacity} Beds
//             </Badge>
//           </div>

//           {/* Room Slots Grid */}
//           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
//             {room.positions.map((student, index) => (
//               <div key={index}>
//                 {student ? (
//                   <StudentCard
//                     student={student}
//                     onRemove={() => onRemoveStudent(room.id, index)}
//                     bedNumber={index + 1}
//                   />
//                 ) : (
//                   <DroppableSlot roomId={room.id} position={index} />
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Drag Overlay - Rendered via Portal to document.body */}
//       {typeof document !== "undefined" &&
//         createPortal(
//           <DragOverlay dropAnimation={null}>
//             {activeStudent ? (
//               <DraggableStudentCard student={activeStudent} isDragging />
//             ) : null}
//           </DragOverlay>,
//           document.body
//         )}
//     </DndContext>
//   )
// }




// // "use client"

// // import { useState, useCallback } from "react"
// // import {
// //   DndContext,
// //   DragOverlay,
// //   PointerSensor,
// //   useSensor,
// //   useSensors,
// //   DragStartEvent,
// //   DragEndEvent,
// //   DragCancelEvent,
// //   closestCenter,
// //   MeasuringStrategy,
// // } from "@dnd-kit/core"
// // import { createPortal } from "react-dom"
// // import { Building, Room, Student } from "@/types/room-allocation"
// // import { Button } from "@/components/ui/button"
// // import { Badge } from "@/components/ui/badge"
// // import { Input } from "@/components/ui/input"
// // import { Search, Users, ChevronLeft, ChevronRight } from "lucide-react"
// // import { DraggableStudentCard } from "./draggable-student-card"
// // import { DroppableSlot } from "./droppable-slot"
// // import { StudentCard } from "./student-card"
// // import { cn } from "@/lib/utils"

// // interface RoomDetailViewProps {
// //   building: Building
// //   room: Room
// //   unassignedStudents: Student[]
// //   onAssignStudent: (roomId: string, position: number, student: Student) => void
// //   onRemoveStudent: (roomId: string, position: number) => void
// // }

// // export function RoomDetailView({
// //   building,
// //   room,
// //   unassignedStudents,
// //   onAssignStudent,
// //   onRemoveStudent,
// // }: RoomDetailViewProps) {
// //   const [searchTerm, setSearchTerm] = useState("")
// //   const [activeStudent, setActiveStudent] = useState<Student | null>(null)
// //   const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)

// //   // Configure sensor with distance constraint
// //   const sensors = useSensors(
// //     useSensor(PointerSensor, {
// //       activationConstraint: {
// //         distance: 8,
// //       },
// //     })
// //   )

// //   const filteredStudents = unassignedStudents.filter(
// //     (s) =>
// //       s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
// //       s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
// //   )

// //   const occupancy = room.positions.filter((p) => p !== null).length

// //   const handleDragStart = useCallback((event: DragStartEvent) => {
// //     const { active } = event
// //     const studentData = active.data.current?.student as Student | undefined
    
// //     if (studentData) {
// //       setActiveStudent(studentData)
// //     }
// //   }, [])

// //   const handleDragEnd = useCallback((event: DragEndEvent) => {
// //     const { active, over } = event
    
// //     // Always reset active student
// //     setActiveStudent(null)

// //     // If not dropped over anything, do nothing
// //     if (!over) return

// //     const overId = over.id.toString()

// //     // Only process if dropped on a valid slot
// //     if (!overId.startsWith("slot-")) return

// //     // Get student from active data
// //     const studentData = active.data.current?.student as Student | undefined
// //     if (!studentData) return

// //     // Parse slot ID: "slot-{roomId}-{position}"
// //     const parts = overId.split("-")
// //     const position = parseInt(parts[parts.length - 1])
// //     const targetRoomId = parts.slice(1, -1).join("-")

// //     // Validate: correct room and empty slot
// //     if (targetRoomId === room.id && room.positions[position] === null) {
// //       onAssignStudent(room.id, position, studentData)
// //     }
// //   }, [room.id, room.positions, onAssignStudent])

// //   const handleDragCancel = useCallback((event: DragCancelEvent) => {
// //     setActiveStudent(null)
// //   }, [])

// //   return (
// //     <DndContext
// //       sensors={sensors}
// //       collisionDetection={closestCenter}
// //       onDragStart={handleDragStart}
// //       onDragEnd={handleDragEnd}
// //       onDragCancel={handleDragCancel}
// //       measuring={{
// //         droppable: {
// //           strategy: MeasuringStrategy.Always,
// //         },
// //       }}
// //     >
// //       <div className="h-full flex overflow-hidden">
// //         {/* Students Panel */}
// //         <div
// //           className={cn(
// //             "flex-shrink-0 bg-background border-r flex flex-col transition-all duration-300 relative z-10",
// //             isPanelCollapsed ? "w-12" : "w-80"
// //           )}
// //         >
// //           {isPanelCollapsed ? (
// //             <div className="flex flex-col items-center py-4">
// //               <Button
// //                 variant="ghost"
// //                 size="icon"
// //                 onClick={() => setIsPanelCollapsed(false)}
// //                 className="mb-2"
// //               >
// //                 <ChevronRight className="h-4 w-4" />
// //               </Button>
// //               <div 
// //                 className="text-sm font-medium text-muted-foreground"
// //                 style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
// //               >
// //                 Students ({unassignedStudents.length})
// //               </div>
// //             </div>
// //           ) : (
// //             <>
// //               {/* Panel Header */}
// //               <div className="p-3 border-b flex-shrink-0 bg-background">
// //                 <div className="flex items-center justify-between mb-2">
// //                   <div className="flex items-center gap-2">
// //                     <Users className="h-4 w-4" />
// //                     <span className="font-medium text-sm">Unassigned</span>
// //                   </div>
// //                   <div className="flex items-center gap-1">
// //                     <Badge variant="secondary" className="text-xs">
// //                       {unassignedStudents.length}
// //                     </Badge>
// //                     <Button
// //                       variant="ghost"
// //                       size="icon"
// //                       className="h-7 w-7"
// //                       onClick={() => setIsPanelCollapsed(true)}
// //                     >
// //                       <ChevronLeft className="h-4 w-4" />
// //                     </Button>
// //                   </div>
// //                 </div>
// //                 <div className="relative">
// //                   <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
// //                   <Input
// //                     placeholder="Search..."
// //                     className="pl-8 h-8 text-sm"
// //                     value={searchTerm}
// //                     onChange={(e) => setSearchTerm(e.target.value)}
// //                   />
// //                 </div>
// //               </div>

// //               {/* Student List */}
// //               <div className="flex-1 overflow-y-auto p-2 space-y-2">
// //                 {filteredStudents.length === 0 ? (
// //                   <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
// //                     <Users className="h-6 w-6 mb-2 opacity-50" />
// //                     <p className="text-xs">
// //                       {searchTerm ? "No results" : "All assigned"}
// //                     </p>
// //                   </div>
// //                 ) : (
// //                   filteredStudents.map((student) => (
// //                     <DraggableStudentCard key={student.id} student={student} />
// //                   ))
// //                 )}
// //               </div>
// //             </>
// //           )}
// //         </div>

// //         {/* Room Grid Area */}
// //         <div className="flex-1 overflow-auto p-6 bg-muted/30">
// //           {/* Room Header */}
// //           <div className="flex items-center justify-between mb-6">
// //             <div>
// //               <h2 className="text-xl font-bold">Room {room.roomNo}</h2>
// //               <p className="text-sm text-muted-foreground">
// //                 {building.code} • Floor {room.floor}
// //               </p>
// //             </div>
// //             <Badge variant="outline" className="text-sm">
// //               {occupancy}/{room.capacity} Beds
// //             </Badge>
// //           </div>

// //           {/* Room Slots Grid */}
// //           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
// //             {room.positions.map((student, index) => (
// //               <div key={index}>
// //                 {student ? (
// //                   <StudentCard
// //                     student={student}
// //                     onRemove={() => onRemoveStudent(room.id, index)}
// //                     bedNumber={index + 1}
// //                   />
// //                 ) : (
// //                   <DroppableSlot roomId={room.id} position={index} />
// //                 )}
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </div>

// //       {/* Drag Overlay - Rendered via Portal to document.body */}
// //       {typeof document !== "undefined" &&
// //         createPortal(
// //           <DragOverlay
// //             dropAnimation={{
// //               duration: 200,
// //               easing: "ease",
// //             }}
// //             style={{ cursor: "grabbing" }}
// //           >
// //             {activeStudent ? (
// //               <DraggableStudentCard student={activeStudent} isDragging />
// //             ) : null}
// //           </DragOverlay>,
// //           document.body
// //         )}
// //     </DndContext>
// //   )
// // }


// // // "use client"

// // // import { useState, useRef } from "react"
// // // import {
// // //   DndContext,
// // //   DragOverlay,
// // //   PointerSensor,
// // //   useSensor,
// // //   useSensors,
// // //   DragStartEvent,
// // //   DragEndEvent,
// // //   pointerWithin,
// // //   rectIntersection,
// // // } from "@dnd-kit/core"
// // // import { restrictToWindowEdges } from "@dnd-kit/modifiers"
// // // import { Building, Room, Student } from "@/types/room-allocation"
// // // import { Button } from "@/components/ui/button"
// // // import { Badge } from "@/components/ui/badge"
// // // import { Input } from "@/components/ui/input"
// // // import { Search, Users, ChevronLeft, ChevronRight } from "lucide-react"
// // // import { DraggableStudentCard } from "./draggable-student-card"
// // // import { DroppableSlot } from "./droppable-slot"
// // // import { StudentCard } from "./student-card"
// // // import { cn } from "@/lib/utils"

// // // interface RoomDetailViewProps {
// // //   building: Building
// // //   room: Room
// // //   unassignedStudents: Student[]
// // //   onAssignStudent: (roomId: string, position: number, student: Student) => void
// // //   onRemoveStudent: (roomId: string, position: number) => void
// // // }

// // // export function RoomDetailView({
// // //   building,
// // //   room,
// // //   unassignedStudents,
// // //   onAssignStudent,
// // //   onRemoveStudent,
// // // }: RoomDetailViewProps) {
// // //   const [searchTerm, setSearchTerm] = useState("")
// // //   const [activeStudent, setActiveStudent] = useState<Student | null>(null)
// // //   const [isPanelCollapsed, setIsPanelCollapsed] = useState(false)
// // //   const containerRef = useRef<HTMLDivElement>(null)

// // //   // Sensors with proper configuration
// // //   const sensors = useSensors(
// // //     useSensor(PointerSensor, {
// // //       activationConstraint: {
// // //         distance: 10, // Minimum distance before drag starts
// // //       },
// // //     })
// // //   )

// // //   const filteredStudents = unassignedStudents.filter(
// // //     (s) =>
// // //       s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
// // //       s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
// // //   )

// // //   const occupancy = room.positions.filter((p) => p !== null).length

// // //   const handleDragStart = (event: DragStartEvent) => {
// // //     const studentId = event.active.id.toString().replace("student-", "")
// // //     const student = unassignedStudents.find((s) => s.id === studentId)
// // //     if (student) {
// // //       setActiveStudent(student)
// // //       // Prevent body scroll during drag
// // //       document.body.style.overflow = "hidden"
// // //     }
// // //   }

// // //   const handleDragEnd = (event: DragEndEvent) => {
// // //     const { active, over } = event
// // //     setActiveStudent(null)
// // //     document.body.style.overflow = ""

// // //     // Only proceed if dropped over a valid droppable
// // //     if (!over) return

// // //     const overId = over.id.toString()

// // //     // Check if it's a valid slot
// // //     if (!overId.startsWith("slot-")) return

// // //     const studentId = active.id.toString().replace("student-", "")
// // //     const student = unassignedStudents.find((s) => s.id === studentId)

// // //     if (!student) return

// // //     // Parse the slot ID properly
// // //     const parts = overId.split("-")
// // //     const position = parseInt(parts[parts.length - 1])
// // //     const targetRoomId = parts.slice(1, -1).join("-")

// // //     // Verify this is for the current room and the slot is empty
// // //     if (targetRoomId === room.id && room.positions[position] === null) {
// // //       onAssignStudent(room.id, position, student)
// // //     }
// // //   }

// // //   const handleDragCancel = () => {
// // //     setActiveStudent(null)
// // //     document.body.style.overflow = ""
// // //   }

// // //   // Custom collision detection - only detect slots
// // //   const customCollisionDetection = (args: any) => {
// // //     const pointerCollisions = pointerWithin(args)
// // //     const rectCollisions = rectIntersection(args)

// // //     // Prefer pointer collisions for more accurate detection
// // //     if (pointerCollisions.length > 0) {
// // //       return pointerCollisions.filter((collision) =>
// // //         collision.id.toString().startsWith("slot-")
// // //       )
// // //     }

// // //     return rectCollisions.filter((collision) =>
// // //       collision.id.toString().startsWith("slot-")
// // //     )
// // //   }

// // //   return (
// // //     <div ref={containerRef} className="h-full flex overflow-hidden">
// // //       {/* Students Panel */}
// // //       <div
// // //         className={cn(
// // //           "flex-shrink-0 bg-background border-r flex flex-col transition-all duration-300",
// // //           isPanelCollapsed ? "w-12" : "w-80"
// // //         )}
// // //       >
// // //         {isPanelCollapsed ? (
// // //           <div className="flex flex-col items-center py-4">
// // //             <Button
// // //               variant="ghost"
// // //               size="icon"
// // //               onClick={() => setIsPanelCollapsed(false)}
// // //               className="mb-2"
// // //             >
// // //               <ChevronRight className="h-4 w-4" />
// // //             </Button>
// // //             <div className="writing-vertical text-sm font-medium text-muted-foreground rotate-180" style={{ writingMode: "vertical-rl" }}>
// // //               Students ({unassignedStudents.length})
// // //             </div>
// // //           </div>
// // //         ) : (
// // //           <>
// // //             {/* Panel Header */}
// // //             <div className="p-3 border-b flex-shrink-0">
// // //               <div className="flex items-center justify-between mb-2">
// // //                 <div className="flex items-center gap-2">
// // //                   <Users className="h-4 w-4" />
// // //                   <span className="font-medium text-sm">Unassigned</span>
// // //                 </div>
// // //                 <div className="flex items-center gap-1">
// // //                   <Badge variant="secondary" className="text-xs">
// // //                     {unassignedStudents.length}
// // //                   </Badge>
// // //                   <Button
// // //                     variant="ghost"
// // //                     size="icon"
// // //                     className="h-7 w-7"
// // //                     onClick={() => setIsPanelCollapsed(true)}
// // //                   >
// // //                     <ChevronLeft className="h-4 w-4" />
// // //                   </Button>
// // //                 </div>
// // //               </div>
// // //               <div className="relative">
// // //                 <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
// // //                 <Input
// // //                   placeholder="Search..."
// // //                   className="pl-8 h-8 text-sm"
// // //                   value={searchTerm}
// // //                   onChange={(e) => setSearchTerm(e.target.value)}
// // //                 />
// // //               </div>
// // //             </div>

// // //             {/* Panel Content - DnD Context wraps both panels */}
// // //             <DndContext
// // //               sensors={sensors}
// // //               collisionDetection={customCollisionDetection}
// // //               onDragStart={handleDragStart}
// // //               onDragEnd={handleDragEnd}
// // //               onDragCancel={handleDragCancel}
// // //               modifiers={[restrictToWindowEdges]}
// // //             >
// // //               <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-2">
// // //                 {filteredStudents.length === 0 ? (
// // //                   <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
// // //                     <Users className="h-6 w-6 mb-2 opacity-50" />
// // //                     <p className="text-xs">
// // //                       {searchTerm ? "No results" : "All assigned"}
// // //                     </p>
// // //                   </div>
// // //                 ) : (
// // //                   filteredStudents.map((student) => (
// // //                     <DraggableStudentCard key={student.id} student={student} />
// // //                   ))
// // //                 )}
// // //               </div>

// // //               {/* Room Grid - Inside same DnD Context */}
// // //               <RoomGrid
// // //                 room={room}
// // //                 building={building}
// // //                 onRemoveStudent={onRemoveStudent}
// // //               />

// // //               {/* Drag Overlay */}
// // //               <DragOverlay dropAnimation={null}>
// // //                 {activeStudent && (
// // //                   <div className="opacity-90 rotate-3 scale-105">
// // //                     <DraggableStudentCard student={activeStudent} isDragging />
// // //                   </div>
// // //                 )}
// // //               </DragOverlay>
// // //             </DndContext>
// // //           </>
// // //         )}
// // //       </div>

// // //       {/* If collapsed, show room grid outside */}
// // //       {isPanelCollapsed && (
// // //         <div className="flex-1 overflow-auto p-6 bg-muted/30">
// // //           <RoomGridStandalone
// // //             room={room}
// // //             building={building}
// // //             onRemoveStudent={onRemoveStudent}
// // //           />
// // //         </div>
// // //       )}
// // //     </div>
// // //   )
// // // }

// // // // Room Grid Component (inside DnD context)
// // // function RoomGrid({
// // //   room,
// // //   building,
// // //   onRemoveStudent,
// // // }: {
// // //   room: Room
// // //   building: Building
// // //   onRemoveStudent: (roomId: string, position: number) => void
// // // }) {
// // //   const occupancy = room.positions.filter((p) => p !== null).length

// // //   return (
// // //     <div className="flex-1 overflow-auto p-6 bg-muted/30 absolute right-0 top-0 bottom-0 left-80">
// // //       {/* Room Header */}
// // //       <div className="flex items-center justify-between mb-6">
// // //         <div>
// // //           <h2 className="text-xl font-bold">Room {room.roomNo}</h2>
// // //           <p className="text-sm text-muted-foreground">
// // //             {building.code} • Floor {room.floor}
// // //           </p>
// // //         </div>
// // //         <Badge variant="outline" className="text-sm">
// // //           {occupancy}/{room.capacity} Beds
// // //         </Badge>
// // //       </div>

// // //       {/* Room Slots Grid */}
// // //       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
// // //         {room.positions.map((student, index) => (
// // //           <div key={index}>
// // //             {student ? (
// // //               <StudentCard
// // //                 student={student}
// // //                 onRemove={() => onRemoveStudent(room.id, index)}
// // //                 bedNumber={index + 1}
// // //               />
// // //             ) : (
// // //               <DroppableSlot roomId={room.id} position={index} />
// // //             )}
// // //           </div>
// // //         ))}
// // //       </div>
// // //     </div>
// // //   )
// // // }

// // // // Standalone Room Grid (when panel is collapsed)
// // // function RoomGridStandalone({
// // //   room,
// // //   building,
// // //   onRemoveStudent,
// // // }: {
// // //   room: Room
// // //   building: Building
// // //   onRemoveStudent: (roomId: string, position: number) => void
// // // }) {
// // //   const occupancy = room.positions.filter((p) => p !== null).length

// // //   return (
// // //     <>
// // //       <div className="flex items-center justify-between mb-6">
// // //         <div>
// // //           <h2 className="text-xl font-bold">Room {room.roomNo}</h2>
// // //           <p className="text-sm text-muted-foreground">
// // //             {building.code} • Floor {room.floor}
// // //           </p>
// // //         </div>
// // //         <Badge variant="outline" className="text-sm">
// // //           {occupancy}/{room.capacity} Beds
// // //         </Badge>
// // //       </div>

// // //       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
// // //         {room.positions.map((student, index) => (
// // //           <div key={index}>
// // //             {student ? (
// // //               <StudentCard
// // //                 student={student}
// // //                 onRemove={() => onRemoveStudent(room.id, index)}
// // //                 bedNumber={index + 1}
// // //               />
// // //             ) : (
// // //               <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 h-[160px] flex items-center justify-center">
// // //                 <span className="text-sm text-muted-foreground">Bed {index + 1}</span>
// // //               </div>
// // //             )}
// // //           </div>
// // //         ))}
// // //       </div>
// // //     </>
// // //   )
// // // }




// // // // "use client"

// // // // import { useState } from "react"
// // // // import {
// // // //   DndContext,
// // // //   DragOverlay,
// // // //   closestCorners,
// // // //   PointerSensor,
// // // //   useSensor,
// // // //   useSensors,
// // // //   DragStartEvent,
// // // //   DragEndEvent,
// // // // } from "@dnd-kit/core"
// // // // import { Building, Room, Student } from "@/types/room-allocation"
// // // // import { Button } from "@/components/ui/button"
// // // // import { Badge } from "@/components/ui/badge"
// // // // import { Input } from "@/components/ui/input"
// // // // import { ArrowLeft, Search, Users, Home } from "lucide-react"
// // // // import { DraggableStudentCard } from "./draggable-student-card"
// // // // import { DroppableSlot } from "./droppable-slot"
// // // // import { StudentCard } from "./student-card"

// // // // interface RoomDetailViewProps {
// // // //   building: Building
// // // //   room: Room
// // // //   unassignedStudents: Student[]
// // // //   onAssignStudent: (roomId: string, position: number, student: Student) => void
// // // //   onRemoveStudent: (roomId: string, position: number) => void
// // // //   onBack: () => void
// // // // }

// // // // export function RoomDetailView({
// // // //   building,
// // // //   room,
// // // //   unassignedStudents,
// // // //   onAssignStudent,
// // // //   onRemoveStudent,
// // // //   onBack,
// // // // }: RoomDetailViewProps) {
// // // //   const [searchTerm, setSearchTerm] = useState("")
// // // //   const [activeStudent, setActiveStudent] = useState<Student | null>(null)

// // // //   const sensors = useSensors(
// // // //     useSensor(PointerSensor, {
// // // //       activationConstraint: { distance: 8 },
// // // //     })
// // // //   )

// // // //   const filteredStudents = unassignedStudents.filter(
// // // //     (s) =>
// // // //       s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
// // // //       s.studentId.toLowerCase().includes(searchTerm.toLowerCase())
// // // //   )

// // // //   const occupancy = room.positions.filter((p) => p !== null).length
// // // //   const occupancyPercent = Math.round((occupancy / room.capacity) * 100)

// // // //   const handleDragStart = (event: DragStartEvent) => {
// // // //     const studentId = event.active.id.toString().replace("student-", "")
// // // //     const student = unassignedStudents.find((s) => s.id === studentId)
// // // //     if (student) {
// // // //       setActiveStudent(student)
// // // //     }
// // // //   }

// // // //   const handleDragEnd = (event: DragEndEvent) => {
// // // //     const { active, over } = event
// // // //     setActiveStudent(null)

// // // //     if (!over) return

// // // //     const studentId = active.id.toString().replace("student-", "")
// // // //     const student = unassignedStudents.find((s) => s.id === studentId)

// // // //     if (!student) return

// // // //     const overId = over.id.toString()

// // // //     if (overId.startsWith("slot-")) {
// // // //       const parts = overId.split("-")
// // // //       const position = parseInt(parts[parts.length - 1])
// // // //       const targetRoomId = parts.slice(1, -1).join("-")

// // // //       if (targetRoomId === room.id && room.positions[position] === null) {
// // // //         onAssignStudent(room.id, position, student)
// // // //       }
// // // //     }
// // // //   }

// // // //   return (
// // // //     <DndContext
// // // //       sensors={sensors}
// // // //       collisionDetection={closestCorners}
// // // //       onDragStart={handleDragStart}
// // // //       onDragEnd={handleDragEnd}
// // // //     >
// // // //       <div className="flex gap-6 h-[calc(100vh-180px)]">
// // // //         {/* Unassigned Students Sidebar */}
// // // //         <div className="w-80 flex-shrink-0 bg-white rounded-lg border shadow-sm flex flex-col">
// // // //           <div className="p-4 border-b bg-gradient-to-r from-slate-50 to-slate-100">
// // // //             <h2 className="text-lg font-bold flex items-center gap-2 mb-2">
// // // //               <Users className="h-5 w-5" />
// // // //               Unassigned Students
// // // //             </h2>
// // // //             <Badge variant="secondary" className="mb-3">
// // // //               {unassignedStudents.length} Students
// // // //             </Badge>
// // // //             <div className="relative">
// // // //               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
// // // //               <Input
// // // //                 placeholder="Search students..."
// // // //                 className="pl-10"
// // // //                 value={searchTerm}
// // // //                 onChange={(e) => setSearchTerm(e.target.value)}
// // // //               />
// // // //             </div>
// // // //           </div>

// // // //           <div className="flex-1 overflow-y-auto p-3 space-y-2">
// // // //             {filteredStudents.length === 0 ? (
// // // //               <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
// // // //                 <Users className="h-8 w-8 mb-2 opacity-50" />
// // // //                 <p className="text-sm font-medium">
// // // //                   {searchTerm ? "No students found" : "All students assigned!"}
// // // //                 </p>
// // // //               </div>
// // // //             ) : (
// // // //               filteredStudents.map((student) => (
// // // //                 <DraggableStudentCard key={student.id} student={student} />
// // // //               ))
// // // //             )}
// // // //           </div>
// // // //         </div>

// // // //         {/* Room Detail */}
// // // //         <div className="flex-1 bg-white rounded-lg border shadow-sm flex flex-col overflow-hidden">
// // // //           {/* Room Header */}
// // // //           <div className="p-4 border-b bg-gradient-to-r from-slate-50 to-slate-100">
// // // //             <div className="flex items-center justify-between mb-3">
// // // //               <div className="flex items-center gap-3">
// // // //                 <Button variant="ghost" size="icon" onClick={onBack}>
// // // //                   <ArrowLeft className="h-5 w-5" />
// // // //                 </Button>
// // // //                 <div>
// // // //                   <div className="flex items-center gap-2">
// // // //                     <Home className="h-5 w-5 text-primary" />
// // // //                     <h2 className="text-xl font-bold">Room {room.roomNo}</h2>
// // // //                   </div>
// // // //                   <p className="text-sm text-muted-foreground">
// // // //                     {building.name} • Floor {room.floor}
// // // //                   </p>
// // // //                 </div>
// // // //               </div>
// // // //               <Badge
// // // //                 variant={occupancyPercent === 100 ? "destructive" : "default"}
// // // //                 className="text-sm"
// // // //               >
// // // //                 {occupancy}/{room.capacity} Members
// // // //               </Badge>
// // // //             </div>

// // // //             {/* Occupancy Progress */}
// // // //             <div className="space-y-1">
// // // //               <div className="flex justify-between text-sm">
// // // //                 <span className="text-muted-foreground">Occupancy</span>
// // // //                 <span className="font-medium">{occupancyPercent}%</span>
// // // //               </div>
// // // //               <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
// // // //                 <div
// // // //                   className={`h-full transition-all ${
// // // //                     occupancyPercent === 100
// // // //                       ? "bg-red-500"
// // // //                       : occupancyPercent >= 60
// // // //                       ? "bg-yellow-500"
// // // //                       : "bg-green-500"
// // // //                   }`}
// // // //                   style={{ width: `${occupancyPercent}%` }}
// // // //                 />
// // // //               </div>
// // // //             </div>
// // // //           </div>

// // // //           {/* Room Slots Grid */}
// // // //           <div className="flex-1 overflow-y-auto p-6">
// // // //             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
// // // //               {room.positions.map((student, index) => (
// // // //                 <div key={index} className="relative">
// // // //                   {student ? (
// // // //                     <StudentCard
// // // //                       student={student}
// // // //                       onRemove={() => onRemoveStudent(room.id, index)}
// // // //                     />
// // // //                   ) : (
// // // //                     <DroppableSlot roomId={room.id} position={index} />
// // // //                   )}
// // // //                 </div>
// // // //               ))}
// // // //             </div>
// // // //           </div>
// // // //         </div>
// // // //       </div>

// // // //       {/* Drag Overlay */}
// // // //       <DragOverlay>
// // // //         {activeStudent && (
// // // //           <div className="cursor-grabbing scale-105 opacity-90">
// // // //             <DraggableStudentCard student={activeStudent} isDragging />
// // // //           </div>
// // // //         )}
// // // //       </DragOverlay>
// // // //     </DndContext>
// // // //   )
// // // // }