"use client"

import { useDroppable } from "@dnd-kit/core"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface DroppableSlotProps {
  bedId: string
  bedName: string
}

export function DroppableSlot({ bedId, bedName }: DroppableSlotProps) {
  const { setNodeRef, isOver, active } = useDroppable({
    id: `slot-${bedId}`,
    data: { bedId, type: "slot" },
  })

  const isDragActive = !!active

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "border-2 border-dashed rounded-lg h-[160px] flex flex-col items-center justify-center transition-all duration-200",
        isOver
          ? "border-primary bg-primary/10 scale-[1.02] shadow-lg"
          : isDragActive
          ? "border-primary/50 bg-primary/5 border-solid"
          : "border-muted-foreground/30 hover:border-muted-foreground/50"
      )}
    >
      <div
        className={cn(
          "w-10 h-10 rounded-full border-2 border-dashed flex items-center justify-center mb-2 transition-all duration-200",
          isOver
            ? "border-primary text-primary bg-primary/20 scale-110"
            : isDragActive
            ? "border-primary/50 text-primary/70"
            : "border-muted-foreground/40 text-muted-foreground/60"
        )}
      >
        <Plus className={cn("h-5 w-5", isOver && "scale-110")} />
      </div>
      <span className={cn(
        "text-xs font-medium transition-colors",
        isOver ? "text-primary" : "text-muted-foreground"
      )}>
        {isOver ? "Release to assign" : bedName}
      </span>
    </div>
  )
}

// "use client"

// import { useDroppable } from "@dnd-kit/core"
// import { Plus } from "lucide-react"
// import { cn } from "@/lib/utils"

// interface DroppableSlotProps {
//   roomId: string
//   position: number
// }

// export function DroppableSlot({ roomId, position }: DroppableSlotProps) {
//   const { setNodeRef, isOver, active } = useDroppable({
//     id: `slot-${roomId}-${position}`,
//     data: { roomId, position, type: "slot" },
//   })

//   // Check if something is being dragged (for visual feedback)
//   const isDragActive = !!active

//   return (
//     <div
//       ref={setNodeRef}
//       className={cn(
//         "border-2 border-dashed rounded-lg h-[160px] flex flex-col items-center justify-center transition-all duration-200",
//         isOver
//           ? "border-primary bg-primary/10 scale-[1.02] shadow-lg"
//           : isDragActive
//           ? "border-primary/50 bg-primary/5 border-solid"
//           : "border-muted-foreground/30 hover:border-muted-foreground/50"
//       )}
//     >
//       <div
//         className={cn(
//           "w-10 h-10 rounded-full border-2 border-dashed flex items-center justify-center mb-2 transition-all duration-200",
//           isOver
//             ? "border-primary text-primary bg-primary/20 scale-110"
//             : isDragActive
//             ? "border-primary/50 text-primary/70"
//             : "border-muted-foreground/40 text-muted-foreground/60"
//         )}
//       >
//         <Plus className={cn("h-5 w-5", isOver && "scale-110")} />
//       </div>
//       <span className={cn(
//         "text-xs font-medium transition-colors",
//         isOver ? "text-primary" : "text-muted-foreground"
//       )}>
//         {isOver ? "Release to assign" : `Bed ${position + 1}`}
//       </span>
//     </div>
//   )
// }







// // "use client"

// // import { useDroppable } from "@dnd-kit/core"
// // import { Plus } from "lucide-react"
// // import { cn } from "@/lib/utils"

// // interface DroppableSlotProps {
// //   roomId: string
// //   position: number
// // }

// // export function DroppableSlot({ roomId, position }: DroppableSlotProps) {
// //   const { setNodeRef, isOver, active } = useDroppable({
// //     id: `slot-${roomId}-${position}`,
// //     data: { roomId, position, type: "slot" },
// //   })

// //   const isDragging = !!active

// //   return (
// //     <div
// //       ref={setNodeRef}
// //       className={cn(
// //         "border-2 border-dashed rounded-lg h-[160px] flex flex-col items-center justify-center transition-all",
// //         isOver
// //           ? "border-primary bg-primary/10 scale-[1.02]"
// //           : isDragging
// //           ? "border-primary/50 bg-primary/5"
// //           : "border-muted-foreground/30 hover:border-muted-foreground/50"
// //       )}
// //     >
// //       <div
// //         className={cn(
// //           "w-10 h-10 rounded-full border-2 border-dashed flex items-center justify-center mb-2 transition-colors",
// //           isOver
// //             ? "border-primary text-primary bg-primary/10"
// //             : "border-muted-foreground/40 text-muted-foreground/60"
// //         )}
// //       >
// //         <Plus className="h-5 w-5" />
// //       </div>
// //       <span className="text-xs font-medium text-muted-foreground">
// //         {isOver ? "Release to assign" : `Bed ${position + 1}`}
// //       </span>
// //     </div>
// //   )
// // }



// // // "use client"

// // // import { useDroppable } from "@dnd-kit/core"
// // // import { Plus } from "lucide-react"
// // // import { cn } from "@/lib/utils"

// // // interface DroppableSlotProps {
// // //   roomId: string
// // //   position: number
// // // }

// // // export function DroppableSlot({ roomId, position }: DroppableSlotProps) {
// // //   const { setNodeRef, isOver } = useDroppable({
// // //     id: `slot-${roomId}-${position}`,
// // //     data: { roomId, position, type: "slot" },
// // //   })

// // //   return (
// // //     <div
// // //       ref={setNodeRef}
// // //       className={cn(
// // //         "border-2 border-dashed rounded-lg p-4 h-[180px] flex items-center justify-center transition-all",
// // //         isOver
// // //           ? "border-primary bg-primary/5 scale-105"
// // //           : "border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/50"
// // //       )}
// // //     >
// // //       <div className="flex flex-col items-center gap-2 text-muted-foreground">
// // //         <div
// // //           className={cn(
// // //             "w-14 h-14 rounded-full border-2 border-dashed flex items-center justify-center transition-colors",
// // //             isOver ? "border-primary text-primary" : "border-muted-foreground/50"
// // //           )}
// // //         >
// // //           <Plus className="h-6 w-6" />
// // //         </div>
// // //         <span className="text-xs font-medium text-center">
// // //           {isOver ? "Drop here" : "Drop Student"}
// // //         </span>
// // //         <span className="text-xs text-muted-foreground">Bed {position + 1}</span>
// // //       </div>
// // //     </div>
// // //   )
// // // }