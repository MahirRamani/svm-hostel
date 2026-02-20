"use client"

import { useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
import { UnassignedStudent, getStudentInitials } from "@/types/room-allocation"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

interface DraggableStudentCardProps {
  student: UnassignedStudent
  isDragging?: boolean
}

export function DraggableStudentCard({ student, isDragging }: DraggableStudentCardProps) {
  const { attributes, listeners, setNodeRef, isDragging: isBeingDragged } = useDraggable({
    id: `student-${student.id}`,
    data: { student, type: "student" },
  })

  const initials = getStudentInitials(student.studentName)

  // Overlay version
  if (isDragging) {
    return (
      <div className="bg-white border-2 border-primary rounded-lg p-2.5 shadow-xl w-72">
        <div className="flex items-center gap-2.5">
          <Avatar className="h-9 w-9 flex-shrink-0">
            <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm truncate">{student.fullName}</h3>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-xs text-muted-foreground">{student.studentId}</span>
              {student.class && (
                <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                  {student.class}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Original card
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        "bg-white border rounded-lg p-2.5 cursor-grab active:cursor-grabbing hover:shadow-md hover:border-primary/50 transition-all select-none touch-none",
        isBeingDragged && "opacity-40 border-dashed border-primary"
      )}
    >
      <div className="flex items-center gap-2.5">
        <Avatar className="h-9 w-9 flex-shrink-0">
          <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate">{student.fullName}</h3>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-xs text-muted-foreground">{student.studentId}</span>
            {student.class && (
              <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                {student.class}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}





// "use client"

// import { useDraggable } from "@dnd-kit/core"
// import { Student } from "@/types/room-allocation"
// import { Badge } from "@/components/ui/badge"
// import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// import { cn } from "@/lib/utils"

// interface DraggableStudentCardProps {
//   student: Student
//   isDragging?: boolean // This prop is only true when rendered inside DragOverlay
// }

// export function DraggableStudentCard({ student, isDragging }: DraggableStudentCardProps) {
//   const { attributes, listeners, setNodeRef, isDragging: isBeingDragged } = useDraggable({
//     id: `student-${student.id}`,
//     data: { student, type: "student" },
//   })

//   // When rendered inside DragOverlay (isDragging prop = true)
//   // This is the "flying" card that follows the cursor
//   if (isDragging) {
//     return (
//       <div className="bg-white border-2 border-primary rounded-lg p-2.5 shadow-xl w-72">
//         <div className="flex items-center gap-2.5">
//           <Avatar className="h-9 w-9 flex-shrink-0">
//             <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
//               {student.image}
//             </AvatarFallback>
//           </Avatar>
//           <div className="flex-1 min-w-0">
//             <h3 className="font-medium text-sm truncate">{student.name}</h3>
//             <div className="flex items-center gap-1 mt-0.5">
//               <span className="text-xs text-muted-foreground">{student.studentId}</span>
//               <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
//                 {student.std}
//               </Badge>
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   // Original card in the list - NO transform applied
//   // Just becomes transparent when being dragged
//   return (
//     <div
//       ref={setNodeRef}
//       {...listeners}
//       {...attributes}
//       className={cn(
//         "bg-white border rounded-lg p-2.5 cursor-grab active:cursor-grabbing hover:shadow-md hover:border-primary/50 transition-all select-none touch-none",
//         isBeingDragged && "opacity-40 border-dashed border-primary"
//       )}
//     >
//       <div className="flex items-center gap-2.5">
//         <Avatar className="h-9 w-9 flex-shrink-0">
//           <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
//             {student.image}
//           </AvatarFallback>
//         </Avatar>
//         <div className="flex-1 min-w-0">
//           <h3 className="font-medium text-sm truncate">{student.name}</h3>
//           <div className="flex items-center gap-1 mt-0.5">
//             <span className="text-xs text-muted-foreground">{student.studentId}</span>
//             <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
//               {student.std}
//             </Badge>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }





// // "use client"

// // import { useDraggable } from "@dnd-kit/core"
// // import { CSS } from "@dnd-kit/utilities"
// // import { Student } from "@/types/room-allocation"
// // import { Badge } from "@/components/ui/badge"
// // import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// // import { cn } from "@/lib/utils"

// // interface DraggableStudentCardProps {
// //   student: Student
// //   isDragging?: boolean
// // }

// // export function DraggableStudentCard({ student, isDragging }: DraggableStudentCardProps) {
// //   const { attributes, listeners, setNodeRef, transform, isDragging: isCurrentlyDragging } = useDraggable({
// //     id: `student-${student.id}`,
// //     data: { student },
// //   })

// //   const style = transform
// //     ? {
// //         transform: CSS.Translate.toString(transform),
// //       }
// //     : undefined

// //   return (
// //     <div
// //       ref={setNodeRef}
// //       style={style}
// //       {...listeners}
// //       {...attributes}
// //       className={cn(
// //         "bg-white border rounded-lg p-2.5 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow select-none",
// //         (isDragging || isCurrentlyDragging) && "opacity-50 shadow-lg"
// //       )}
// //     >
// //       <div className="flex items-center gap-2.5">
// //         <Avatar className="h-9 w-9 flex-shrink-0">
// //           <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
// //             {student.image}
// //           </AvatarFallback>
// //         </Avatar>
// //         <div className="flex-1 min-w-0">
// //           <h3 className="font-medium text-sm truncate">{student.name}</h3>
// //           <div className="flex items-center gap-1 mt-0.5">
// //             <span className="text-xs text-muted-foreground">{student.studentId}</span>
// //             <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
// //               {student.std}
// //             </Badge>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   )
// // }




// // // "use client"

// // // import { useDraggable } from "@dnd-kit/core"
// // // import { Student } from "@/types/room-allocation"
// // // import { Badge } from "@/components/ui/badge"
// // // import { Avatar, AvatarFallback } from "@/components/ui/avatar"

// // // interface DraggableStudentCardProps {
// // //   student: Student
// // //   isDragging?: boolean
// // // }

// // // export function DraggableStudentCard({ student, isDragging }: DraggableStudentCardProps) {
// // //   const { attributes, listeners, setNodeRef, transform } = useDraggable({
// // //     id: `student-${student.id}`,
// // //     data: { student },
// // //   })

// // //   const style = transform
// // //     ? {
// // //         transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
// // //         opacity: isDragging ? 0.5 : 1,
// // //       }
// // //     : undefined

// // //   return (
// // //     <div
// // //       ref={setNodeRef}
// // //       style={style}
// // //       {...listeners}
// // //       {...attributes}
// // //       className="bg-white border rounded-lg p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
// // //     >
// // //       <div className="flex items-start gap-3">
// // //         <Avatar className="h-10 w-10">
// // //           <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-sm">
// // //             {student.image}
// // //           </AvatarFallback>
// // //         </Avatar>
// // //         <div className="flex-1 min-w-0">
// // //           <h3 className="font-semibold text-sm truncate">{student.name}</h3>
// // //           <p className="text-xs text-muted-foreground">{student.studentId}</p>
// // //           <div className="flex gap-1 mt-1 flex-wrap">
// // //             <Badge variant="secondary" className="text-xs px-1.5 py-0 h-5">
// // //               {student.std}
// // //             </Badge>
// // //             <Badge variant="outline" className="text-xs px-1.5 py-0 h-5">
// // //               {student.medium}
// // //             </Badge>
// // //           </div>
// // //           {student.inDate && (
// // //             <div className="text-xs text-muted-foreground mt-1">
// // //               In: {student.inDate} | Out: {student.outDate}
// // //             </div>
// // //           )}
// // //         </div>
// // //       </div>
// // //     </div>
// // //   )
// // // }