"use client"

import { useState, useMemo } from "react"
import { BuildingWithStats, RoomWithStats } from "@/types/room-allocation"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface RoomsGridViewProps {
  building: BuildingWithStats
  rooms: RoomWithStats[]
  onSelectRoom: (room: RoomWithStats) => void
}

export function RoomsGridView({ building, rooms, onSelectRoom }: RoomsGridViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [floorFilter, setFloorFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const floors = [...new Set(rooms.map((r) => r.floor))].sort((a, b) => a - b)

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesFloor = floorFilter === "all" || room.floor === parseInt(floorFilter)
      
      if (statusFilter === "all") return matchesSearch && matchesFloor
      if (statusFilter === "available") {
        return matchesSearch && matchesFloor && room.occupiedBeds < room.totalBeds && room.isActive
      }
      if (statusFilter === "full") {
        return matchesSearch && matchesFloor && room.occupiedBeds === room.totalBeds && room.totalBeds > 0
      }
      if (statusFilter === "inactive") {
        return matchesSearch && matchesFloor && !room.isActive
      }
      return matchesSearch && matchesFloor
    })
  }, [rooms, searchTerm, floorFilter, statusFilter])

  // Group by floor
  const roomsByFloor = useMemo(() => {
    return filteredRooms.reduce((acc, room) => {
      if (!acc[room.floor]) acc[room.floor] = []
      acc[room.floor].push(room)
      return acc
    }, {} as Record<number, RoomWithStats[]>)
  }, [filteredRooms])

  // Room style based on occupancy
  const getRoomStyle = (room: RoomWithStats) => {
    if (!room.isActive) return "opacity-50 cursor-not-allowed"
    if (room.totalBeds === 0) return "border-gray-300 bg-gray-50"
    if (room.occupiedBeds === room.totalBeds) return "border-red-300 bg-red-50"
    if (room.occupiedBeds === 0) return "border-green-300 bg-green-50"
    return "border-amber-300 bg-amber-50"
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Filters Bar */}
      <div className="flex-shrink-0 p-4 border-b bg-background">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search rooms..."
              className="pl-10 h-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={floorFilter} onValueChange={setFloorFilter}>
            <SelectTrigger className="w-[130px] h-9">
              <SelectValue placeholder="All Floors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Floors</SelectItem>
              {floors.map((floor) => (
                <SelectItem key={floor} value={floor.toString()}>
                  Floor {floor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px] h-9">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="full">Full</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-6">
          {Object.entries(roomsByFloor)
            .sort(([a], [b]) => parseInt(a) - parseInt(b))
            .map(([floor, floorRooms]) => (
              <div key={floor}>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  Floor {floor}
                </h3>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-3">
                  {floorRooms.map((room) => {
                    const isClickable = room.isActive

                    return (
                      <Card
                        key={room.id}
                        className={cn(
                          "cursor-pointer hover:shadow-md transition-all hover:scale-105",
                          getRoomStyle(room),
                          !isClickable && "pointer-events-none"
                        )}
                        onClick={() => isClickable && onSelectRoom(room)}
                      >
                        <CardContent className="p-3 text-center">
                          <span className="text-lg font-bold block">{room.name}</span>
                          
                          {/* Occupancy Dots */}
                          <div className="flex justify-center gap-1 mt-2 flex-wrap">
                            {room.totalBeds > 0 ? (
                              Array.from({ length: room.totalBeds }).map((_, idx) => (
                                <div
                                  key={idx}
                                  className={cn(
                                    "w-2.5 h-2.5 rounded-full transition-colors",
                                    idx < room.occupiedBeds ? "bg-primary" : "bg-muted-foreground/30"
                                  )}
                                />
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">No beds</span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>
            ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No rooms found</p>
          </div>
        )}
      </div>
    </div>
  )
}


// "use client"

// import { useState, useMemo } from "react"
// import { BuildingWithStats, RoomWithStats } from "@/types/room-allocation"
// import { Card, CardContent } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
// import { Search } from "lucide-react"
// import { cn } from "@/lib/utils"

// // interface RoomsGridViewProps {
// //   building: Building
// //   rooms: Room[]
// //   onSelectRoom: (room: Room) => void
// // }

// // Update interface
// interface RoomsGridViewProps {
//   building: BuildingWithStats
//   rooms: RoomWithStats[]
//   onSelectRoom: (room: RoomWithStats) => void
// }

// export function RoomsGridView({ building, rooms, onSelectRoom }: RoomsGridViewProps) {
//   const [searchTerm, setSearchTerm] = useState("")
//   const [floorFilter, setFloorFilter] = useState<string>("all")
//   const [statusFilter, setStatusFilter] = useState<string>("all")

//   const floors = [...new Set(rooms.map((r) => r.floor))].sort()

//   const filteredRooms = useMemo(() => {
//     return rooms.filter((room) => {
//       const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase())
//       const matchesFloor = floorFilter === "all" || room.floor === parseInt(floorFilter)
      
//       if (statusFilter === "all") return matchesSearch && matchesFloor
//       if (statusFilter === "available") {
//         const occupied = room.positions.filter((p) => p !== null).length
//         return matchesSearch && matchesFloor && occupied < room.capacity && room.status !== "maintenance"
//       }
//       if (statusFilter === "full") {
//         const occupied = room.positions.filter((p) => p !== null).length
//         return matchesSearch && matchesFloor && occupied === room.capacity
//       }
//       if (statusFilter === "maintenance") {
//         return matchesSearch && matchesFloor && room.status === "maintenance"
//       }
//       return matchesSearch && matchesFloor
//     })
//   }, [rooms, searchTerm, floorFilter, statusFilter])

//   // Group by floor
//   const roomsByFloor = useMemo(() => {
//     return filteredRooms.reduce((acc, room) => {
//       if (!acc[room.floor]) acc[room.floor] = []
//       acc[room.floor].push(room)
//       return acc
//     }, {} as Record<number, Room[]>)
//   }, [filteredRooms])

//   // const getRoomStyle = (room: Room) => {
//   //   if (room.status === "maintenance") return "opacity-50 cursor-not-allowed"
//   //   const occupied = room.positions.filter((p) => p !== null).length
//   //   if (occupied === room.capacity) return "border-red-300 bg-red-50"
//   //   if (occupied === 0) return "border-green-300 bg-green-50"
//   //   return "border-amber-300 bg-amber-50"
//   // }

//   // Update room style function
// const getRoomStyle = (room: RoomWithStats) => {
//   if (!room.isActive) return "opacity-50 cursor-not-allowed"
//   if (room.occupiedBeds === room.totalBeds && room.totalBeds > 0) return "border-red-300 bg-red-50"
//   if (room.occupiedBeds === 0) return "border-green-300 bg-green-50"
//   return "border-amber-300 bg-amber-50"
// }

//   return (
//     <div className="h-full flex flex-col overflow-hidden">
//       {/* Filters Bar */}
//       <div className="flex-shrink-0 p-4 border-b bg-background">
//         <div className="flex flex-wrap gap-3 items-center">
//           <div className="relative flex-1 min-w-[200px] max-w-xs">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input
//               placeholder="Search rooms..."
//               className="pl-10 h-9"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//           </div>
//           <Select value={floorFilter} onValueChange={setFloorFilter}>
//             <SelectTrigger className="w-[130px] h-9">
//               <SelectValue placeholder="All Floors" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Floors</SelectItem>
//               {floors.map((floor) => (
//                 <SelectItem key={floor} value={floor.toString()}>
//                   Floor {floor}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//           <Select value={statusFilter} onValueChange={setStatusFilter}>
//             <SelectTrigger className="w-[130px] h-9">
//               <SelectValue placeholder="All Status" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Status</SelectItem>
//               <SelectItem value="available">Available</SelectItem>
//               <SelectItem value="full">Full</SelectItem>
//               <SelectItem value="maintenance">Maintenance</SelectItem>
//             </SelectContent>
//           </Select>
//         </div>
//       </div>

//       {/* Rooms Grid */}
//       <div className="flex-1 overflow-auto p-4">
//         <div className="space-y-6">
//           {Object.entries(roomsByFloor)
//             .sort(([a], [b]) => parseInt(a) - parseInt(b))
//             .map(([floor, floorRooms]) => (
//               <div key={floor}>
//                 <h3 className="text-sm font-medium text-muted-foreground mb-3">
//                   Floor {floor}
//                 </h3>
//                 <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-3">
//                   {floorRooms.map((room) => {
//                     const occupied = room.positions.filter((p) => p !== null).length
//                     const isClickable = room.status !== "maintenance"

//                     return (
//                       <Card
//                         key={room.id}
//                         className={cn(
//                           "cursor-pointer hover:shadow-md transition-all hover:scale-105",
//                           getRoomStyle(room),
//                           !isClickable && "pointer-events-none"
//                         )}
//                         onClick={() => isClickable && onSelectRoom(room)}
//                       >
//                         <CardContent className="p-3 text-center">
//                           <span className="text-lg font-bold block">{room.roomNo}</span>
                          
//                           {/* Occupancy Dots */}
//                           {/* <div className="flex justify-center gap-1 mt-2 flex-wrap">
//                             {room.positions.map((pos, idx) => (
//                               <div
//                                 key={idx}
//                                 className={cn(
//                                   "w-2.5 h-2.5 rounded-full transition-colors",
//                                   pos !== null
//                                     ? "bg-primary"
//                                     : "bg-muted-foreground/30"
//                                 )}
//                               />
//                             ))}
//                           </div> */}
//                           <div className="flex justify-center gap-1 mt-2 flex-wrap">
//                             {Array.from({ length: room.totalBeds }).map((_, idx) => (
//                               <div
//                                 key={idx}
//                                 className={cn(
//                                   "w-2.5 h-2.5 rounded-full transition-colors",
//                                   idx < room.occupiedBeds ? "bg-primary" : "bg-muted-foreground/30"
//                                 )}
//                               />
//                             ))}
//                           </div>
//                         </CardContent>
//                       </Card>
//                     )
//                   })}
//                 </div>
//               </div>
//             ))}
//         </div>

//         {filteredRooms.length === 0 && (
//           <div className="text-center py-12 text-muted-foreground">
//             <p>No rooms found</p>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }


// // "use client"

// // import { useState } from "react"
// // import { Building, Room } from "@/types/room-allocation"
// // import { Card, CardContent } from "@/components/ui/card"
// // import { Badge } from "@/components/ui/badge"
// // import { Button } from "@/components/ui/button"
// // import { Input } from "@/components/ui/input"
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select"
// // import { ArrowLeft, Search, Users, DoorOpen, Wrench } from "lucide-react"

// // interface RoomsGridViewProps {
// //   building: Building
// //   rooms: Room[]
// //   onSelectRoom: (room: Room) => void
// //   onBack: () => void
// // }

// // export function RoomsGridView({
// //   building,
// //   rooms,
// //   onSelectRoom,
// //   onBack,
// // }: RoomsGridViewProps) {
// //   const [searchTerm, setSearchTerm] = useState("")
// //   const [floorFilter, setFloorFilter] = useState<string>("all")
// //   const [statusFilter, setStatusFilter] = useState<string>("all")

// //   // Get unique floors
// //   const floors = [...new Set(rooms.map((r) => r.floor))].sort()

// //   // Filter rooms
// //   const filteredRooms = rooms.filter((room) => {
// //     const matchesSearch = room.roomNo.toLowerCase().includes(searchTerm.toLowerCase())
// //     const matchesFloor = floorFilter === "all" || room.floor === parseInt(floorFilter)
// //     const matchesStatus = statusFilter === "all" || room.status === statusFilter
// //     return matchesSearch && matchesFloor && matchesStatus
// //   })

// //   // Group rooms by floor
// //   const roomsByFloor = filteredRooms.reduce((acc, room) => {
// //     if (!acc[room.floor]) {
// //       acc[room.floor] = []
// //     }
// //     acc[room.floor].push(room)
// //     return acc
// //   }, {} as Record<number, Room[]>)

// //   const getStatusBadge = (room: Room) => {
// //     const occupied = room.positions.filter((p) => p !== null).length
// //     const total = room.capacity

// //     if (room.status === "maintenance") {
// //       return <Badge variant="outline" className="bg-gray-100">Maintenance</Badge>
// //     }
// //     if (occupied === total) {
// //       return <Badge variant="destructive">Full</Badge>
// //     }
// //     if (occupied === 0) {
// //       return <Badge variant="secondary">Empty</Badge>
// //     }
// //     return <Badge variant="default" className="bg-green-500">{occupied}/{total}</Badge>
// //   }

// //   const getRoomCardStyle = (room: Room) => {
// //     if (room.status === "maintenance") {
// //       return "border-gray-300 bg-gray-50 opacity-60"
// //     }
// //     const occupied = room.positions.filter((p) => p !== null).length
// //     if (occupied === room.capacity) {
// //       return "border-red-200 bg-red-50"
// //     }
// //     if (occupied === 0) {
// //       return "border-green-200 bg-green-50"
// //     }
// //     return "border-yellow-200 bg-yellow-50"
// //   }

// //   return (
// //     <div className="space-y-6">
// //       {/* Header */}
// //       <div className="flex items-center justify-between">
// //         <div className="flex items-center gap-4">
// //           <Button variant="ghost" size="icon" onClick={onBack}>
// //             <ArrowLeft className="h-5 w-5" />
// //           </Button>
// //           <div>
// //             <h2 className="text-2xl font-bold">{building.name}</h2>
// //             <p className="text-muted-foreground">
// //               {rooms.length} rooms across {building.floors} floors
// //             </p>
// //           </div>
// //         </div>
// //         <Badge variant="secondary" className="text-sm">
// //           {building.code}
// //         </Badge>
// //       </div>

// //       {/* Filters */}
// //       <div className="flex flex-wrap gap-4 items-center">
// //         <div className="relative flex-1 min-w-[200px] max-w-sm">
// //           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
// //           <Input
// //             placeholder="Search rooms..."
// //             className="pl-10"
// //             value={searchTerm}
// //             onChange={(e) => setSearchTerm(e.target.value)}
// //           />
// //         </div>
// //         <Select value={floorFilter} onValueChange={setFloorFilter}>
// //           <SelectTrigger className="w-[150px]">
// //             <SelectValue placeholder="All Floors" />
// //           </SelectTrigger>
// //           <SelectContent>
// //             <SelectItem value="all">All Floors</SelectItem>
// //             {floors.map((floor) => (
// //               <SelectItem key={floor} value={floor.toString()}>
// //                 Floor {floor}
// //               </SelectItem>
// //             ))}
// //           </SelectContent>
// //         </Select>
// //         <Select value={statusFilter} onValueChange={setStatusFilter}>
// //           <SelectTrigger className="w-[150px]">
// //             <SelectValue placeholder="All Status" />
// //           </SelectTrigger>
// //           <SelectContent>
// //             <SelectItem value="all">All Status</SelectItem>
// //             <SelectItem value="available">Available</SelectItem>
// //             <SelectItem value="full">Full</SelectItem>
// //             <SelectItem value="maintenance">Maintenance</SelectItem>
// //           </SelectContent>
// //         </Select>
// //       </div>

// //       {/* Rooms Grid by Floor */}
// //       <div className="space-y-8">
// //         {Object.entries(roomsByFloor)
// //           .sort(([a], [b]) => parseInt(a) - parseInt(b))
// //           .map(([floor, floorRooms]) => (
// //             <div key={floor} className="space-y-4">
// //               <div className="flex items-center gap-2">
// //                 <h3 className="text-lg font-semibold">Floor {floor}</h3>
// //                 <Badge variant="outline">{floorRooms.length} rooms</Badge>
// //               </div>
// //               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
// //                 {floorRooms.map((room) => {
// //                   const occupied = room.positions.filter((p) => p !== null).length

// //                   return (
// //                     <Card
// //                       key={room.id}
// //                       className={`cursor-pointer hover:shadow-md transition-all hover:scale-[1.02] ${getRoomCardStyle(room)}`}
// //                       onClick={() => room.status !== "maintenance" && onSelectRoom(room)}
// //                     >
// //                       <CardContent className="p-4">
// //                         <div className="flex items-center justify-between mb-3">
// //                           <div className="flex items-center gap-2">
// //                             {room.status === "maintenance" ? (
// //                               <Wrench className="h-5 w-5 text-gray-400" />
// //                             ) : (
// //                               <DoorOpen className="h-5 w-5 text-primary" />
// //                             )}
// //                             <span className="font-bold text-lg">{room.roomNo}</span>
// //                           </div>
// //                         </div>
                        
// //                         <div className="space-y-2">
// //                           <div className="flex items-center justify-between text-sm">
// //                             <span className="text-muted-foreground flex items-center gap-1">
// //                               <Users className="h-3 w-3" />
// //                               Capacity
// //                             </span>
// //                             <span className="font-medium">{room.capacity}</span>
// //                           </div>
                          
// //                           {getStatusBadge(room)}
                          
// //                           {room.status !== "maintenance" && (
// //                             <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden mt-2">
// //                               <div
// //                                 className={`h-full transition-all ${
// //                                   occupied === room.capacity
// //                                     ? "bg-red-500"
// //                                     : occupied === 0
// //                                     ? "bg-gray-300"
// //                                     : "bg-green-500"
// //                                 }`}
// //                                 style={{ width: `${(occupied / room.capacity) * 100}%` }}
// //                               />
// //                             </div>
// //                           )}
// //                         </div>
// //                       </CardContent>
// //                     </Card>
// //                   )
// //                 })}
// //               </div>
// //             </div>
// //           ))}
// //       </div>

// //       {filteredRooms.length === 0 && (
// //         <div className="text-center py-12 text-muted-foreground">
// //           <DoorOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
// //           <p>No rooms found matching your criteria</p>
// //         </div>
// //       )}
// //     </div>
// //   )
// // }