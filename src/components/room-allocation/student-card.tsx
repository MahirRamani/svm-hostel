"use client"

import { Student, getStudentFullName, getStudentInitials } from "@/types/room-allocation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"

interface StudentCardProps {
  student: Student
  bedName: string
  onRemove: () => void
}

export function StudentCard({ student, bedName, onRemove }: StudentCardProps) {
  const fullName = getStudentFullName(student.studentName)
  const initials = getStudentInitials(student.studentName)

  return (
    <div className="relative group bg-white border rounded-lg p-3 hover:shadow-md transition-shadow h-[160px]">
      <Button
        variant="destructive"
        size="icon"
        className="absolute -top-2 -right-2 h-5 w-5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
        onClick={onRemove}
      >
        <X className="h-3 w-3" />
      </Button>

      <Badge variant="outline" className="absolute top-2 left-2 text-[10px] px-1.5 py-0">
        {bedName}
      </Badge>

      <div className="flex flex-col items-center text-center h-full justify-center pt-3">
        <Avatar className="h-12 w-12 mb-2">
          <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white">
            {initials}
          </AvatarFallback>
        </Avatar>
        <h3 className="font-medium text-sm truncate w-full">{fullName}</h3>
        <p className="text-xs text-muted-foreground">{student.studentId}</p>
        <div className="flex gap-1 mt-1">
          {student.class && (
            <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
              {student.class}
            </Badge>
          )}
          {student.medium && (
            <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">
              {student.medium}
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}



// "use client"

// import { Student } from "@/types/room-allocation"
// import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// import { Button } from "@/components/ui/button"
// import { Badge } from "@/components/ui/badge"
// import { X } from "lucide-react"

// interface StudentCardProps {
//   student: Student
//   onRemove: () => void
//   bedNumber: number
// }

// export function StudentCard({ student, onRemove, bedNumber }: StudentCardProps) {
//   return (
//     <div className="relative group bg-white border rounded-lg p-3 hover:shadow-md transition-shadow h-[160px]">
//       <Button
//         variant="destructive"
//         size="icon"
//         className="absolute -top-2 -right-2 h-5 w-5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
//         onClick={onRemove}
//       >
//         <X className="h-3 w-3" />
//       </Button>

//       <Badge variant="outline" className="absolute top-2 left-2 text-[10px] px-1.5 py-0">
//         Bed {bedNumber}
//       </Badge>

//       <div className="flex flex-col items-center text-center h-full justify-center pt-3">
//         <Avatar className="h-12 w-12 mb-2">
//           <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white">
//             {student.image}
//           </AvatarFallback>
//         </Avatar>
//         <h3 className="font-medium text-sm truncate w-full">{student.name}</h3>
//         <p className="text-xs text-muted-foreground">{student.studentId}</p>
//         <div className="flex gap-1 mt-1">
//           <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
//             {student.std}
//           </Badge>
//           <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">
//             {student.medium}
//           </Badge>
//         </div>
//       </div>
//     </div>
//   )
// }





// // "use client"

// // import { Student } from "@/types/room-allocation"
// // import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// // import { Button } from "@/components/ui/button"
// // import { X } from "lucide-react"

// // interface StudentCardProps {
// //   student: Student
// //   onRemove: () => void
// // }

// // export function StudentCard({ student, onRemove }: StudentCardProps) {
// //   return (
// //     <div className="relative group bg-white border-2 border-muted rounded-lg p-4 hover:shadow-md transition-shadow h-[180px]">
// //       <Button
// //         variant="destructive"
// //         size="icon"
// //         className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
// //         onClick={onRemove}
// //       >
// //         <X className="h-3 w-3" />
// //       </Button>

// //       <div className="flex flex-col items-center text-center h-full justify-center">
// //         <Avatar className="h-14 w-14 mb-2">
// //           <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-lg">
// //             {student.image}
// //           </AvatarFallback>
// //         </Avatar>
// //         <h3 className="font-semibold text-sm mb-0.5 truncate w-full">{student.name}</h3>
// //         <p className="text-xs text-muted-foreground mb-2">{student.studentId}</p>
// //         {student.inDate && (
// //           <div className="text-xs text-muted-foreground space-y-0.5">
// //             <div>In: {student.inDate}</div>
// //             <div>Out: {student.outDate}</div>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   )
// // }