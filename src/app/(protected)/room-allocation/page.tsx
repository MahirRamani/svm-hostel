// "use client"

// import { useState, useMemo } from "react"
// import MainLayout from "@/components/layout/main-layout"
// import { BuildingsView } from "@/components/room-allocation/buildings-view"
// import { RoomsGridView } from "@/components/room-allocation/rooms-grid-view"
// import { RoomDetailView } from "@/components/room-allocation/room-detail-view"
// import { Button } from "@/components/ui/button"
// import { Building, Room, Student, ViewMode } from "@/types/room-allocation"
// Add these imports at top
import {
  getBuildingsWithStats,
  getRoomsForBuilding,
  getBedsForRoom,
  getUnassignedStudents,
  assignStudentToBed,
  removeStudentFromBed,
  addBuilding,
  addRoom,
  addBed,
} from "@/actions/room-allocation"
import { getStudentFullName, getStudentInitials } from "@/types/room-allocation"
import { Plus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// Sample Data
// const initialBuildings: Building[] = [
//   { id: "building-a", name: "Building A", code: "BLD-A", totalRooms: 50, occupiedRooms: 42, totalCapacity: 200, currentOccupancy: 156, floors: 4 },
//   { id: "building-b", name: "Building B", code: "BLD-B", totalRooms: 40, occupiedRooms: 35, totalCapacity: 160, currentOccupancy: 128, floors: 4 },
//   { id: "building-c", name: "Building C", code: "BLD-C", totalRooms: 30, occupiedRooms: 20, totalCapacity: 120, currentOccupancy: 75, floors: 3 },
//   { id: "building-d", name: "Building D", code: "BLD-D", totalRooms: 25, occupiedRooms: 0, totalCapacity: 100, currentOccupancy: 0, floors: 2 },
// ]

// const initialRooms: Room[] = [
//   { id: "room-a-101", roomNo: "101", capacity: 4, buildingId: "building-a", floor: 1, status: "available", positions: [
//     { id: "6", name: "John Doe", studentId: "#12350", std: "10th", medium: "English", image: "JD", inDate: "26/10/23", outDate: "02/11/23" },
//     { id: "7", name: "Jane Smith", studentId: "#12351", std: "11th", medium: "Hindi", image: "JS", inDate: "25/10/23", outDate: "30/10/23" },
//     null,
//     { id: "9", name: "Emily White", studentId: "#12353", std: "10th", medium: "Gujarati", image: "EW", inDate: "28/10/23", outDate: "05/11/23" },
//   ]},
//   { id: "room-a-102", roomNo: "102", capacity: 5, buildingId: "building-a", floor: 1, status: "available", positions: [
//     { id: "10", name: "Sarah Brown", studentId: "#12354", std: "11th", medium: "English", image: "SB", inDate: "25/10/23", outDate: "02/11/23" },
//     null,
//     { id: "11", name: "Mike Davis", studentId: "#12355", std: "10th", medium: "Hindi", image: "MD", inDate: "27/10/23", outDate: "04/11/23" },
//     null, null,
//   ]},
//   { id: "room-a-103", roomNo: "103", capacity: 4, buildingId: "building-a", floor: 1, status: "full", positions: [
//     { id: "20", name: "Tom Wilson", studentId: "#12360", std: "10th", medium: "English", image: "TW", inDate: "25/10/23", outDate: "02/11/23" },
//     { id: "21", name: "Amy Lee", studentId: "#12361", std: "11th", medium: "Hindi", image: "AL", inDate: "25/10/23", outDate: "02/11/23" },
//     { id: "22", name: "Bob Chen", studentId: "#12362", std: "9th", medium: "English", image: "BC", inDate: "25/10/23", outDate: "02/11/23" },
//     { id: "23", name: "Lisa Park", studentId: "#12363", std: "10th", medium: "Gujarati", image: "LP", inDate: "25/10/23", outDate: "02/11/23" },
//   ]},
//   { id: "room-a-104", roomNo: "104", capacity: 4, buildingId: "building-a", floor: 1, status: "maintenance", positions: [null, null, null, null] },
//   { id: "room-a-201", roomNo: "201", capacity: 3, buildingId: "building-a", floor: 2, status: "available", positions: [null, null, null] },
//   { id: "room-a-202", roomNo: "202", capacity: 6, buildingId: "building-a", floor: 2, status: "available", positions: [
//     { id: "12", name: "Lisa Anderson", studentId: "#12356", std: "9th", medium: "English", image: "LA", inDate: "25/10/23", outDate: "02/11/23" },
//     null, null, null, null, null,
//   ]},
//   { id: "room-b-101", roomNo: "101", capacity: 4, buildingId: "building-b", floor: 1, status: "available", positions: [null, null, null, null] },
//   { id: "room-b-102", roomNo: "102", capacity: 4, buildingId: "building-b", floor: 1, status: "available", positions: [
//     { id: "30", name: "Chris Martin", studentId: "#12370", std: "10th", medium: "English", image: "CM", inDate: "25/10/23", outDate: "02/11/23" },
//     { id: "31", name: "Diana Ross", studentId: "#12371", std: "11th", medium: "Hindi", image: "DR", inDate: "25/10/23", outDate: "02/11/23" },
//     null, null,
//   ]},
// ]

// const initialUnassignedStudents: Student[] = [
//   { id: "1", name: "Alex Johnson", studentId: "#12345", std: "10th", medium: "English", image: "AJ", inDate: "25/10/23", outDate: "02/11/23" },
//   { id: "2", name: "Ben Carter", studentId: "#12346", std: "11th", medium: "English", image: "BC", inDate: "26/10/23", outDate: "03/11/23" },
//   { id: "3", name: "Charlie Davis", studentId: "#12347", std: "9th", medium: "Hindi", image: "CD", inDate: "27/10/23", outDate: "04/11/23" },
//   { id: "4", name: "David Miller", studentId: "#12348", std: "10th", medium: "English", image: "DM", inDate: "28/10/23", outDate: "05/11/23" },
//   { id: "5", name: "Ethan Wilson", studentId: "#12349", std: "11th", medium: "Gujarati", image: "EW", inDate: "29/10/23", outDate: "06/11/23" },
//   { id: "13", name: "Frank Moore", studentId: "#12357", std: "10th", medium: "English", image: "FM", inDate: "25/10/23", outDate: "02/11/23" },
//   { id: "14", name: "Grace Taylor", studentId: "#12358", std: "11th", medium: "Hindi", image: "GT", inDate: "26/10/23", outDate: "03/11/23" },
//   { id: "15", name: "Henry Clark", studentId: "#12359", std: "9th", medium: "Gujarati", image: "HC", inDate: "27/10/23", outDate: "04/11/23" },
// ]

// export default function RoomAllocationPage() {
//   const [viewMode, setViewMode] = useState<ViewMode>("buildings")
//   const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null)
//   const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
//   const [buildings, setBuildings] = useState<Building[]>(initialBuildings)
//   const [rooms, setRooms] = useState<Room[]>(initialRooms)
//   const [unassignedStudents, setUnassignedStudents] = useState<Student[]>(initialUnassignedStudents)
//   const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

//   // Breadcrumbs
//   const breadcrumbs = useMemo(() => {
//     const items = [
//       {
//         label: "Room Allocation",
//         onClick: () => {
//           setViewMode("buildings")
//           setSelectedBuilding(null)
//           setSelectedRoom(null)
//         },
//       },
//     ]

//     if (viewMode === "buildings") {
//       items.push({ label: "Buildings" })
//     }

//     if (selectedBuilding && (viewMode === "rooms" || viewMode === "room-detail")) {
//       items.push({
//         label: selectedBuilding.code,
//         onClick: () => {
//           setViewMode("rooms")
//           setSelectedRoom(null)
//         },
//       })
//     }

//     if (selectedRoom && viewMode === "room-detail") {
//       items.push({ label: `Room ${selectedRoom.roomNo}` })
//     }

//     return items
//   }, [viewMode, selectedBuilding, selectedRoom])

//   // Get action button based on current view
//   const getHeaderActions = () => {
//     switch (viewMode) {
//       case "buildings":
//         return (
//           <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
//             <DialogTrigger asChild>
//               <Button size="sm">
//                 <Plus className="mr-2 h-4 w-4" />
//                 Add Building
//               </Button>
//             </DialogTrigger>
//             <DialogContent>
//               <DialogHeader>
//                 <DialogTitle>Add New Building</DialogTitle>
//               </DialogHeader>
//               <div className="grid gap-4 py-4">
//                 <div className="grid gap-2">
//                   <Label htmlFor="buildingName">Building Name</Label>
//                   <Input id="buildingName" placeholder="e.g., Building E" />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="buildingCode">Building Code</Label>
//                   <Input id="buildingCode" placeholder="e.g., BLD-E" />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="floors">Number of Floors</Label>
//                   <Input id="floors" type="number" placeholder="e.g., 4" />
//                 </div>
//                 <Button onClick={() => setIsAddDialogOpen(false)}>Add Building</Button>
//               </div>
//             </DialogContent>
//           </Dialog>
//         )
//       case "rooms":
//         return (
//           <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
//             <DialogTrigger asChild>
//               <Button size="sm">
//                 <Plus className="mr-2 h-4 w-4" />
//                 Add Room
//               </Button>
//             </DialogTrigger>
//             <DialogContent>
//               <DialogHeader>
//                 <DialogTitle>Add New Room</DialogTitle>
//               </DialogHeader>
//               <div className="grid gap-4 py-4">
//                 <div className="grid gap-2">
//                   <Label htmlFor="roomNo">Room Number</Label>
//                   <Input id="roomNo" placeholder="e.g., 301" />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="floor">Floor</Label>
//                   <Input id="floor" type="number" placeholder="e.g., 3" />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label htmlFor="capacity">Capacity (Beds)</Label>
//                   <Input id="capacity" type="number" placeholder="e.g., 4" />
//                 </div>
//                 <Button onClick={() => setIsAddDialogOpen(false)}>Add Room</Button>
//               </div>
//             </DialogContent>
//           </Dialog>
//         )
//       case "room-detail":
//         return (
//           <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
//             <DialogTrigger asChild>
//               <Button size="sm">
//                 <Plus className="mr-2 h-4 w-4" />
//                 Add Bed
//               </Button>
//             </DialogTrigger>
//             <DialogContent>
//               <DialogHeader>
//                 <DialogTitle>Add Bed to Room {selectedRoom?.roomNo}</DialogTitle>
//               </DialogHeader>
//               <div className="grid gap-4 py-4">
//                 <p className="text-sm text-muted-foreground">
//                   Current capacity: {selectedRoom?.capacity} beds
//                 </p>
//                 <div className="grid gap-2">
//                   <Label htmlFor="newBeds">Number of Beds to Add</Label>
//                   <Input id="newBeds" type="number" defaultValue={1} min={1} />
//                 </div>
//                 <Button onClick={() => setIsAddDialogOpen(false)}>Add Bed(s)</Button>
//               </div>
//             </DialogContent>
//           </Dialog>
//         )
//       default:
//         return null
//     }
//   }

//   const handleBuildingSelect = (building: Building) => {
//     setSelectedBuilding(building)
//     setViewMode("rooms")
//   }

//   const handleRoomSelect = (room: Room) => {
//     setSelectedRoom(room)
//     setViewMode("room-detail")
//   }

//   const handleAssignStudent = (roomId: string, position: number, student: Student) => {
//     setRooms((prevRooms) =>
//       prevRooms.map((room) => {
//         if (room.id === roomId) {
//           const newPositions = [...room.positions]
//           newPositions[position] = student
//           return { ...room, positions: newPositions }
//         }
//         return room
//       })
//     )
//     setUnassignedStudents((prev) => prev.filter((s) => s.id !== student.id))

//     if (selectedRoom?.id === roomId) {
//       setSelectedRoom((prev) => {
//         if (!prev) return null
//         const newPositions = [...prev.positions]
//         newPositions[position] = student
//         return { ...prev, positions: newPositions }
//       })
//     }
//   }

//   const handleRemoveStudent = (roomId: string, position: number) => {
//     const room = rooms.find((r) => r.id === roomId)
//     if (!room) return
//     const student = room.positions[position]
//     if (!student) return

//     setRooms((prevRooms) =>
//       prevRooms.map((r) => {
//         if (r.id === roomId) {
//           const newPositions = [...r.positions]
//           newPositions[position] = null
//           return { ...r, positions: newPositions }
//         }
//         return r
//       })
//     )
//     setUnassignedStudents((prev) => [...prev, student])

//     if (selectedRoom?.id === roomId) {
//       setSelectedRoom((prev) => {
//         if (!prev) return null
//         const newPositions = [...prev.positions]
//         newPositions[position] = null
//         return { ...prev, positions: newPositions }
//       })
//     }
//   }

//   const buildingRooms = useMemo(() => {
//     if (!selectedBuilding) return []
//     return rooms.filter((room) => room.buildingId === selectedBuilding.id)
//   }, [selectedBuilding, rooms])

//   return (
//     <MainLayout breadcrumbs={breadcrumbs} headerActions={getHeaderActions()}>
//       <div className="h-full overflow-hidden">
//         {viewMode === "buildings" && (
//           <BuildingsView buildings={buildings} onSelectBuilding={handleBuildingSelect} />
//         )}

//         {viewMode === "rooms" && selectedBuilding && (
//           <RoomsGridView
//             building={selectedBuilding}
//             rooms={buildingRooms}
//             onSelectRoom={handleRoomSelect}
//           />
//         )}

//         {viewMode === "room-detail" && selectedRoom && selectedBuilding && (
//           <RoomDetailView
//             building={selectedBuilding}
//             room={selectedRoom}
//             unassignedStudents={unassignedStudents}
//             onAssignStudent={handleAssignStudent}
//             onRemoveStudent={handleRemoveStudent}
//           />
//         )}
//       </div>
//     </MainLayout>
//   )
// }

// import { getBuildingsWithStats, getUnassignedStudents } from "@/actions/room-allocation"
import { RoomAllocationClient } from "@/components/room-allocation/room-allocation-client"

export default async function RoomAllocationPage() {
  const [buildings, unassignedStudents] = await Promise.all([
    getBuildingsWithStats(),
    getUnassignedStudents(),
  ])

  return (
    <RoomAllocationClient
      initialBuildings={buildings}
      initialUnassignedStudents={unassignedStudents}
    />
  )
}




// "use client"

// import { useState, useMemo } from "react"
// import MainLayout from "@/components/layout/main-layout"
// import { BuildingsView } from "@/components/room-allocation/buildings-view"
// import { RoomsGridView } from "@/components/room-allocation/rooms-grid-view"
// import { RoomDetailView } from "@/components/room-allocation/room-detail-view"
// import { Button } from "@/components/ui/button"
// import { Building, Room, Student, ViewMode, BreadcrumbItem } from "@/types/room-allocation"
// import { Plus, Download } from "lucide-react"

// // Sample Data
// const buildings: Building[] = [
//   {
//     id: "building-a",
//     name: "Building A",
//     code: "BLD-A",
//     totalRooms: 50,
//     occupiedRooms: 42,
//     totalCapacity: 200,
//     currentOccupancy: 156,
//     floors: 4,
//   },
//   {
//     id: "building-b",
//     name: "Building B",
//     code: "BLD-B",
//     totalRooms: 40,
//     occupiedRooms: 35,
//     totalCapacity: 160,
//     currentOccupancy: 128,
//     floors: 4,
//   },
//   {
//     id: "building-c",
//     name: "Building C",
//     code: "BLD-C",
//     totalRooms: 30,
//     occupiedRooms: 20,
//     totalCapacity: 120,
//     currentOccupancy: 75,
//     floors: 3,
//   },
//   {
//     id: "building-d",
//     name: "Building D",
//     code: "BLD-D",
//     totalRooms: 25,
//     occupiedRooms: 0,
//     totalCapacity: 100,
//     currentOccupancy: 0,
//     floors: 2,
//   },
// ]

// const initialRooms: Room[] = [
//   {
//     id: "room-a-101",
//     roomNo: "101",
//     capacity: 4,
//     buildingId: "building-a",
//     floor: 1,
//     status: "available",
//     positions: [
//       { id: "6", name: "John Doe", studentId: "#12350", std: "10th", medium: "English", image: "JD", inDate: "26/10/23", outDate: "02/11/23" },
//       { id: "7", name: "Jane Smith", studentId: "#12351", std: "11th", medium: "Hindi", image: "JS", inDate: "25/10/23", outDate: "30/10/23" },
//       null,
//       { id: "9", name: "Emily White", studentId: "#12353", std: "10th", medium: "Gujarati", image: "EW", inDate: "28/10/23", outDate: "05/11/23" },
//     ],
//   },
//   {
//     id: "room-a-102",
//     roomNo: "102",
//     capacity: 5,
//     buildingId: "building-a",
//     floor: 1,
//     status: "available",
//     positions: [
//       { id: "10", name: "Sarah Brown", studentId: "#12354", std: "11th", medium: "English", image: "SB", inDate: "25/10/23", outDate: "02/11/23" },
//       null,
//       { id: "11", name: "Mike Davis", studentId: "#12355", std: "10th", medium: "Hindi", image: "MD", inDate: "27/10/23", outDate: "04/11/23" },
//       null,
//       null,
//     ],
//   },
//   {
//     id: "room-a-103",
//     roomNo: "103",
//     capacity: 4,
//     buildingId: "building-a",
//     floor: 1,
//     status: "full",
//     positions: [
//       { id: "20", name: "Tom Wilson", studentId: "#12360", std: "10th", medium: "English", image: "TW", inDate: "25/10/23", outDate: "02/11/23" },
//       { id: "21", name: "Amy Lee", studentId: "#12361", std: "11th", medium: "Hindi", image: "AL", inDate: "25/10/23", outDate: "02/11/23" },
//       { id: "22", name: "Bob Chen", studentId: "#12362", std: "9th", medium: "English", image: "BC", inDate: "25/10/23", outDate: "02/11/23" },
//       { id: "23", name: "Lisa Park", studentId: "#12363", std: "10th", medium: "Gujarati", image: "LP", inDate: "25/10/23", outDate: "02/11/23" },
//     ],
//   },
//   {
//     id: "room-a-104",
//     roomNo: "104",
//     capacity: 4,
//     buildingId: "building-a",
//     floor: 1,
//     status: "maintenance",
//     positions: [null, null, null, null],
//   },
//   {
//     id: "room-a-201",
//     roomNo: "201",
//     capacity: 4,
//     buildingId: "building-a",
//     floor: 2,
//     status: "available",
//     positions: [null, null, null, null],
//   },
//   {
//     id: "room-a-202",
//     roomNo: "202",
//     capacity: 6,
//     buildingId: "building-a",
//     floor: 2,
//     status: "available",
//     positions: [
//       { id: "12", name: "Lisa Anderson", studentId: "#12356", std: "9th", medium: "English", image: "LA", inDate: "25/10/23", outDate: "02/11/23" },
//       null, null, null, null, null,
//     ],
//   },
//   {
//     id: "room-b-101",
//     roomNo: "101",
//     capacity: 4,
//     buildingId: "building-b",
//     floor: 1,
//     status: "available",
//     positions: [null, null, null, null],
//   },
//   {
//     id: "room-b-102",
//     roomNo: "102",
//     capacity: 4,
//     buildingId: "building-b",
//     floor: 1,
//     status: "available",
//     positions: [
//       { id: "30", name: "Chris Martin", studentId: "#12370", std: "10th", medium: "English", image: "CM", inDate: "25/10/23", outDate: "02/11/23" },
//       { id: "31", name: "Diana Ross", studentId: "#12371", std: "11th", medium: "Hindi", image: "DR", inDate: "25/10/23", outDate: "02/11/23" },
//       null, null,
//     ],
//   },
// ]

// const initialUnassignedStudents: Student[] = [
//   { id: "1", name: "Alex Johnson", studentId: "#12345", std: "10th", medium: "English", image: "AJ", inDate: "25/10/23", outDate: "02/11/23" },
//   { id: "2", name: "Ben Carter", studentId: "#12346", std: "11th", medium: "English", image: "BC", inDate: "26/10/23", outDate: "03/11/23" },
//   { id: "3", name: "Charlie Davis", studentId: "#12347", std: "9th", medium: "Hindi", image: "CD", inDate: "27/10/23", outDate: "04/11/23" },
//   { id: "4", name: "David Miller", studentId: "#12348", std: "10th", medium: "English", image: "DM", inDate: "28/10/23", outDate: "05/11/23" },
//   { id: "5", name: "Ethan Wilson", studentId: "#12349", std: "11th", medium: "Gujarati", image: "EW", inDate: "29/10/23", outDate: "06/11/23" },
// ]

// export default function RoomAllocationPage() {
//   const [viewMode, setViewMode] = useState<ViewMode>("buildings")
//   const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null)
//   const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
//   const [rooms, setRooms] = useState<Room[]>(initialRooms)
//   const [unassignedStudents, setUnassignedStudents] = useState<Student[]>(initialUnassignedStudents)

//   // Generate breadcrumbs based on current view
//   const breadcrumbs: BreadcrumbItem[] = useMemo(() => {
//     const items: BreadcrumbItem[] = [
//       { label: "Home", href: "/dashboard" },
//       {
//         label: "Room Allocation",
//         onClick: () => {
//           setViewMode("buildings")
//           setSelectedBuilding(null)
//           setSelectedRoom(null)
//         },
//       },
//     ]

//     if (selectedBuilding) {
//       items.push({
//         label: selectedBuilding.name,
//         onClick: () => {
//           setViewMode("rooms")
//           setSelectedRoom(null)
//         },
//       })
//     }

//     if (selectedRoom) {
//       items.push({
//         label: `Room ${selectedRoom.roomNo}`,
//       })
//     }

//     return items
//   }, [selectedBuilding, selectedRoom])

//   // Handle building selection
//   const handleBuildingSelect = (building: Building) => {
//     setSelectedBuilding(building)
//     setViewMode("rooms")
//   }

//   // Handle room selection
//   const handleRoomSelect = (room: Room) => {
//     setSelectedRoom(room)
//     setViewMode("room-detail")
//   }

//   // Handle back navigation
//   const handleBack = () => {
//     if (viewMode === "room-detail") {
//       setSelectedRoom(null)
//       setViewMode("rooms")
//     } else if (viewMode === "rooms") {
//       setSelectedBuilding(null)
//       setViewMode("buildings")
//     }
//   }

//   // Handle student assignment
//   const handleAssignStudent = (roomId: string, position: number, student: Student) => {
//     setRooms((prevRooms) =>
//       prevRooms.map((room) => {
//         if (room.id === roomId) {
//           const newPositions = [...room.positions]
//           newPositions[position] = student
//           return { ...room, positions: newPositions }
//         }
//         return room
//       })
//     )
//     setUnassignedStudents((prev) => prev.filter((s) => s.id !== student.id))

//     // Update selected room if needed
//     if (selectedRoom?.id === roomId) {
//       setSelectedRoom((prev) => {
//         if (!prev) return null
//         const newPositions = [...prev.positions]
//         newPositions[position] = student
//         return { ...prev, positions: newPositions }
//       })
//     }
//   }

//   // Handle student removal
//   const handleRemoveStudent = (roomId: string, position: number) => {
//     const room = rooms.find((r) => r.id === roomId)
//     if (!room) return

//     const student = room.positions[position]
//     if (!student) return

//     setRooms((prevRooms) =>
//       prevRooms.map((r) => {
//         if (r.id === roomId) {
//           const newPositions = [...r.positions]
//           newPositions[position] = null
//           return { ...r, positions: newPositions }
//         }
//         return r
//       })
//     )
//     setUnassignedStudents((prev) => [...prev, student])

//     // Update selected room if needed
//     if (selectedRoom?.id === roomId) {
//       setSelectedRoom((prev) => {
//         if (!prev) return null
//         const newPositions = [...prev.positions]
//         newPositions[position] = null
//         return { ...prev, positions: newPositions }
//       })
//     }
//   }

//   // Get rooms for selected building
//   const buildingRooms = useMemo(() => {
//     if (!selectedBuilding) return []
//     return rooms.filter((room) => room.buildingId === selectedBuilding.id)
//   }, [selectedBuilding, rooms])

//   return (
//     <MainLayout
//       title="Room Allocation"
//       subtitle="Manage student room assignments"
//       breadcrumbs={breadcrumbs.map((b) => ({
//         label: b.label,
//         href: b.href,
//       }))}
//       headerActions={
//         <div className="flex items-center gap-2">
//           <Button variant="outline" size="sm">
//             <Download className="mr-2 h-4 w-4" />
//             Export
//           </Button>
//           <Button size="sm">
//             <Plus className="mr-2 h-4 w-4" />
//             Add Room
//           </Button>
//         </div>
//       }
//     >
//       <div className="p-6">
//         {viewMode === "buildings" && (
//           <BuildingsView
//             buildings={buildings}
//             onSelectBuilding={handleBuildingSelect}
//           />
//         )}

//         {viewMode === "rooms" && selectedBuilding && (
//           <RoomsGridView
//             building={selectedBuilding}
//             rooms={buildingRooms}
//             onSelectRoom={handleRoomSelect}
//             onBack={handleBack}
//           />
//         )}

//         {viewMode === "room-detail" && selectedRoom && selectedBuilding && (
//           <RoomDetailView
//             building={selectedBuilding}
//             room={selectedRoom}
//             unassignedStudents={unassignedStudents}
//             onAssignStudent={handleAssignStudent}
//             onRemoveStudent={handleRemoveStudent}
//             onBack={handleBack}
//           />
//         )}
//       </div>
//     </MainLayout>
//   )
// }