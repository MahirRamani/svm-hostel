"use client"

import { useState, useMemo, useTransition, useCallback } from "react"
import { useRouter } from "next/navigation"
import MainLayout from "@/components/layout/main-layout"
import { BuildingsView } from "./buildings-view"
import { RoomsGridView } from "./rooms-grid-view"
import { RoomDetailView } from "./room-detail-view"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import type { 
  BuildingWithStats, 
  RoomWithStats, 
  BedWithStatus, 
  UnassignedStudent, 
  ViewMode,
  BreadcrumbItem 
} from "@/types/room-allocation"

interface Props {
  initialBuildings: BuildingWithStats[]
  initialUnassignedStudents: UnassignedStudent[]
}

export function RoomAllocationClient({ initialBuildings, initialUnassignedStudents }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  
  const [viewMode, setViewMode] = useState<ViewMode>("buildings")
  const [buildings, setBuildings] = useState(initialBuildings)
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingWithStats | null>(null)
  const [rooms, setRooms] = useState<RoomWithStats[]>([])
  const [selectedRoom, setSelectedRoom] = useState<RoomWithStats | null>(null)
  const [beds, setBeds] = useState<BedWithStatus[]>([])
  const [unassignedStudents, setUnassignedStudents] = useState(initialUnassignedStudents)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Refresh buildings data
  const refreshBuildings = useCallback(async () => {
    const data = await getBuildingsWithStats()
    setBuildings(data)
  }, [])

  // Refresh rooms data for selected building
  const refreshRooms = useCallback(async (buildingId: string) => {
    const data = await getRoomsForBuilding(buildingId)
    setRooms(data)
  }, [])

  // Refresh beds data for selected room
  const refreshBeds = useCallback(async (roomId: string) => {
    const data = await getBedsForRoom(roomId)
    setBeds(data)
  }, [])

  // Refresh unassigned students
  const refreshUnassignedStudents = useCallback(async () => {
    const data = await getUnassignedStudents()
    setUnassignedStudents(data)
  }, [])

  // Breadcrumbs with proper navigation and data refresh
  const breadcrumbs = useMemo((): BreadcrumbItem[] => {
    const items: BreadcrumbItem[] = [
      {
        label: "Room Allocation",
        onClick: async () => {
          // Refresh buildings when going back to buildings view
          await refreshBuildings()
          setViewMode("buildings")
          setSelectedBuilding(null)
          setSelectedRoom(null)
        },
      },
    ]

    if (viewMode === "buildings") {
      items.push({ label: "Buildings" })
    }

    if (selectedBuilding) {
      items.push({
        label: selectedBuilding.name,
        onClick: async () => {
          // Refresh rooms when going back to rooms view
          await refreshRooms(selectedBuilding.id)
          // Also refresh building stats
          await refreshBuildings()
          setViewMode("rooms")
          setSelectedRoom(null)
        },
      })
    }

    if (selectedRoom) {
      items.push({ label: `Room ${selectedRoom.name}` })
    }

    return items
  }, [viewMode, selectedBuilding, selectedRoom, refreshBuildings, refreshRooms])

  // Handle building select
  const handleBuildingSelect = async (building: BuildingWithStats) => {
    setSelectedBuilding(building)
    const roomsData = await getRoomsForBuilding(building.id)
    setRooms(roomsData)
    setViewMode("rooms")
  }

  // Handle room select
  const handleRoomSelect = async (room: RoomWithStats) => {
    setSelectedRoom(room)
    const bedsData = await getBedsForRoom(room.id)
    setBeds(bedsData)
    setViewMode("room-detail")
  }

  // Handle assign student
  const handleAssignStudent = async (bedId: string, student: UnassignedStudent) => {
    startTransition(async () => {
      try {
        await assignStudentToBed(student.id, bedId)
        
        // Refresh beds
        if (selectedRoom) {
          await refreshBeds(selectedRoom.id)
        }
        
        // Remove from unassigned list
        setUnassignedStudents((prev) => prev.filter((s) => s.id !== student.id))
      } catch (error) {
        console.error("Failed to assign student:", error)
      }
    })
  }

  // Handle remove student
  const handleRemoveStudent = async (allocationId: string, student: UnassignedStudent) => {
    startTransition(async () => {
      try {
        await removeStudentFromBed(allocationId)
        
        // Refresh beds
        if (selectedRoom) {
          await refreshBeds(selectedRoom.id)
        }
        
        // Add back to unassigned list
        setUnassignedStudents((prev) => [...prev, student])
      } catch (error) {
        console.error("Failed to remove student:", error)
      }
    })
  }

  // Handle add building
  const handleAddBuilding = async (formData: FormData) => {
    const name = formData.get("name") as string
    const noOfFloor = parseInt(formData.get("noOfFloor") as string)
    const note = formData.get("note") as string

    startTransition(async () => {
      try {
        await addBuilding({ name, noOfFloor, note })
        
        // Refresh buildings list immediately
        await refreshBuildings()
        
        setIsAddDialogOpen(false)
      } catch (error) {
        console.error("Failed to add building:", error)
      }
    })
  }

  // Handle add room
  const handleAddRoom = async (formData: FormData) => {
    if (!selectedBuilding) return
    
    const name = formData.get("name") as string
    const floor = parseInt(formData.get("floor") as string)
    const note = formData.get("note") as string

    startTransition(async () => {
      try {
        await addRoom({ buildingId: selectedBuilding.id, name, floor, note })
        
        // Refresh rooms list immediately
        await refreshRooms(selectedBuilding.id)
        
        // Also refresh buildings to update room count
        await refreshBuildings()
        
        // Update selected building with new stats
        const updatedBuildings = await getBuildingsWithStats()
        const updatedBuilding = updatedBuildings.find(b => b.id === selectedBuilding.id)
        if (updatedBuilding) {
          setSelectedBuilding(updatedBuilding)
        }
        
        setIsAddDialogOpen(false)
      } catch (error) {
        console.error("Failed to add room:", error)
      }
    })
  }

  // Handle add bed
  const handleAddBed = async (formData: FormData) => {
    if (!selectedRoom || !selectedBuilding) return
    
    const name = formData.get("name") as string
    const note = formData.get("note") as string

    startTransition(async () => {
      try {
        await addBed({ roomId: selectedRoom.id, name, note })
        
        // Refresh beds list immediately
        await refreshBeds(selectedRoom.id)
        
        // Refresh rooms to update bed count
        await refreshRooms(selectedBuilding.id)
        
        // Update selected room with new bed count
        const updatedRooms = await getRoomsForBuilding(selectedBuilding.id)
        const updatedRoom = updatedRooms.find(r => r.id === selectedRoom.id)
        if (updatedRoom) {
          setSelectedRoom(updatedRoom)
        }
        
        // Also refresh buildings to update total bed count
        await refreshBuildings()
        
        setIsAddDialogOpen(false)
      } catch (error) {
        console.error("Failed to add bed:", error)
      }
    })
  }

  // Header actions based on view
  const headerActions = useMemo(() => {
    const getDialogContent = () => {
      switch (viewMode) {
        case "buildings":
          return {
            title: "Add Building",
            action: handleAddBuilding,
            buttonText: "Building",
            fields: (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="name">Building Name</Label>
                  <Input id="name" name="name" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="noOfFloor">Number of Floors</Label>
                  <Input id="noOfFloor" name="noOfFloor" type="number" min={1} defaultValue={1} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="note">Note (Optional)</Label>
                  <Textarea id="note" name="note" />
                </div>
              </>
            ),
          }
        case "rooms":
          return {
            title: "Add Room",
            action: handleAddRoom,
            buttonText: "Room",
            fields: (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="name">Room Name/Number</Label>
                  <Input id="name" name="name" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="floor">Floor</Label>
                  <Input 
                    id="floor" 
                    name="floor" 
                    type="number" 
                    min={1} 
                    max={selectedBuilding?.noOfFloor || 1}
                    defaultValue={1} 
                    required 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="note">Note (Optional)</Label>
                  <Textarea id="note" name="note" />
                </div>
              </>
            ),
          }
        case "room-detail":
          return {
            title: "Add Bed",
            action: handleAddBed,
            buttonText: "Bed",
            fields: (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="name">Bed Name/Number</Label>
                  <Input id="name" name="name" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="note">Note (Optional)</Label>
                  <Textarea id="note" name="note" />
                </div>
              </>
            ),
          }
      }
    }

    const dialogContent = getDialogContent()

    return (
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogTrigger asChild>
          <Button size="sm" disabled={isPending}>
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            Add {dialogContent.buttonText}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogContent.title}</DialogTitle>
          </DialogHeader>
          <form action={dialogContent.action} className="grid gap-4 py-4">
            {dialogContent.fields}
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    )
  }, [viewMode, isAddDialogOpen, isPending, selectedBuilding, selectedRoom])

  return (
    <MainLayout breadcrumbs={breadcrumbs} headerActions={headerActions}>
      <div className="h-full overflow-hidden">
        {viewMode === "buildings" && (
          <BuildingsView 
            buildings={buildings} 
            onSelectBuilding={handleBuildingSelect} 
          />
        )}

        {viewMode === "rooms" && selectedBuilding && (
          <RoomsGridView
            building={selectedBuilding}
            rooms={rooms}
            onSelectRoom={handleRoomSelect}
          />
        )}

        {viewMode === "room-detail" && selectedRoom && selectedBuilding && (
          <RoomDetailView
            building={selectedBuilding}
            room={selectedRoom}
            beds={beds}
            unassignedStudents={unassignedStudents}
            onAssignStudent={handleAssignStudent}
            onRemoveStudent={handleRemoveStudent}
            isPending={isPending}
          />
        )}
      </div>
    </MainLayout>
  )
}



// "use client"

// import { useState, useMemo, useTransition } from "react"
// import { useRouter } from "next/navigation"
// import MainLayout from "@/components/layout/main-layout"
// import { BuildingsView } from "./buildings-view"
// import { RoomsGridView } from "./rooms-grid-view"
// import { RoomDetailView } from "./room-detail-view"
// import { Button } from "@/components/ui/button"
// import { Plus, Loader2 } from "lucide-react"
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Textarea } from "@/components/ui/textarea"
// import {
//   getRoomsForBuilding,
//   getBedsForRoom,
//   assignStudentToBed,
//   removeStudentFromBed,
//   addBuilding,
//   addRoom,
//   addBed,
// } from "@/actions/room-allocation"
// import type { 
//   BuildingWithStats, 
//   RoomWithStats, 
//   BedWithStatus, 
//   UnassignedStudent, 
//   ViewMode,
//   BreadcrumbItem  // Add this import
// } from "@/types/room-allocation"

// interface Props {
//   initialBuildings: BuildingWithStats[]
//   initialUnassignedStudents: UnassignedStudent[]
// }

// export function RoomAllocationClient({ initialBuildings, initialUnassignedStudents }: Props) {
//   const router = useRouter()
//   const [isPending, startTransition] = useTransition()
  
//   const [viewMode, setViewMode] = useState<ViewMode>("buildings")
//   const [buildings] = useState(initialBuildings)
//   const [selectedBuilding, setSelectedBuilding] = useState<BuildingWithStats | null>(null)
//   const [rooms, setRooms] = useState<RoomWithStats[]>([])
//   const [selectedRoom, setSelectedRoom] = useState<RoomWithStats | null>(null)
//   const [beds, setBeds] = useState<BedWithStatus[]>([])
//   const [unassignedStudents, setUnassignedStudents] = useState(initialUnassignedStudents)
//   const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

//   // Breadcrumbs
// //   const breadcrumbs = useMemo(() => {
// //     const items = [
// //       {
// //         label: "Room Allocation",
// //         onClick: () => {
// //           setViewMode("buildings")
// //           setSelectedBuilding(null)
// //           setSelectedRoom(null)
// //         },
// //       },
// //     ]

// //     if (viewMode === "buildings") {
// //       items.push({ label: "Buildings" })
// //     }

// //     if (selectedBuilding) {
// //       items.push({
// //         label: selectedBuilding.name,
// //         onClick: () => {
// //           setViewMode("rooms")
// //           setSelectedRoom(null)
// //         },
// //       })
// //     }

// //     if (selectedRoom) {
// //       items.push({ label: `Room ${selectedRoom.name}` })
// //     }

// //     return items
// //   }, [viewMode, selectedBuilding, selectedRoom])

//     const breadcrumbs = useMemo((): BreadcrumbItem[] => {
//   const items: BreadcrumbItem[] = [
//     {
//       label: "Room Allocation",
//       onClick: () => {
//         setViewMode("buildings")
//         setSelectedBuilding(null)
//         setSelectedRoom(null)
//       },
//     },
//   ]

//   if (viewMode === "buildings") {
//     items.push({ label: "Buildings" }) // onClick is optional now
//   }

//   if (selectedBuilding) {
//     items.push({
//       label: selectedBuilding.name,
//       onClick: () => {
//         setViewMode("rooms")
//         setSelectedRoom(null)
//       },
//     })
//   }

//   if (selectedRoom) {
//     items.push({ label: `Room ${selectedRoom.name}` }) // onClick is optional
//   }

//   return items
// }, [viewMode, selectedBuilding, selectedRoom])
//   // Handle building select
//   const handleBuildingSelect = async (building: BuildingWithStats) => {
//     setSelectedBuilding(building)
//     const roomsData = await getRoomsForBuilding(building.id)
//     setRooms(roomsData)
//     setViewMode("rooms")
//   }

//   // Handle room select
//   const handleRoomSelect = async (room: RoomWithStats) => {
//     setSelectedRoom(room)
//     const bedsData = await getBedsForRoom(room.id)
//     setBeds(bedsData)
//     setViewMode("room-detail")
//   }

//   // Handle assign student
//   const handleAssignStudent = async (bedId: string, student: UnassignedStudent) => {
//     startTransition(async () => {
//       try {
//         await assignStudentToBed(student.id, bedId)
//         // Refresh beds and unassigned students
//         if (selectedRoom) {
//           const bedsData = await getBedsForRoom(selectedRoom.id)
//           setBeds(bedsData)
//         }
//         setUnassignedStudents((prev) => prev.filter((s) => s.id !== student.id))
//       } catch (error) {
//         console.error("Failed to assign student:", error)
//       }
//     })
//   }

//   // Handle remove student
//   const handleRemoveStudent = async (allocationId: string, student: UnassignedStudent) => {
//     startTransition(async () => {
//       try {
//         await removeStudentFromBed(allocationId)
//         // Refresh beds
//         if (selectedRoom) {
//           const bedsData = await getBedsForRoom(selectedRoom.id)
//           setBeds(bedsData)
//         }
//         setUnassignedStudents((prev) => [...prev, student])
//       } catch (error) {
//         console.error("Failed to remove student:", error)
//       }
//     })
//   }

//   // Add handlers
//   const handleAddBuilding = async (formData: FormData) => {
//     const name = formData.get("name") as string
//     const noOfFloor = parseInt(formData.get("noOfFloor") as string)
//     const note = formData.get("note") as string

//     startTransition(async () => {
//       await addBuilding({ name, noOfFloor, note })
//     //   const buildingsData = await getBuildings()
//     //   setBuildings(buildingsData)
//       setIsAddDialogOpen(false)
//       router.refresh()
//     })
//   }

//   const handleAddRoom = async (formData: FormData) => {
//     if (!selectedBuilding) return
//     const name = formData.get("name") as string
//     const floor = parseInt(formData.get("floor") as string)
//     const note = formData.get("note") as string

//     startTransition(async () => {
//       await addRoom({ buildingId: selectedBuilding.id, name, floor, note })
//       const roomsData = await getRoomsForBuilding(selectedBuilding.id)
//       setRooms(roomsData)
//       setIsAddDialogOpen(false)
//     })
//   }

//   const handleAddBed = async (formData: FormData) => {
//     if (!selectedRoom) return
//     const name = formData.get("name") as string
//     const note = formData.get("note") as string

//     startTransition(async () => {
//       await addBed({ roomId: selectedRoom.id, name, note })
//       const bedsData = await getBedsForRoom(selectedRoom.id)
//       setBeds(bedsData)
//       setIsAddDialogOpen(false)
//     })
//   }

//   // Header actions based on view
//   const headerActions = useMemo(() => {
//     const dialogContent = {
//       buildings: {
//         title: "Add Building",
//         action: handleAddBuilding,
//         fields: (
//           <>
//             <div className="grid gap-2">
//               <Label htmlFor="name">Building Name</Label>
//               <Input id="name" name="name" required />
//             </div>
//             <div className="grid gap-2">
//               <Label htmlFor="noOfFloor">Number of Floors</Label>
//               <Input id="noOfFloor" name="noOfFloor" type="number" min={1} defaultValue={1} required />
//             </div>
//             <div className="grid gap-2">
//               <Label htmlFor="note">Note (Optional)</Label>
//               <Textarea id="note" name="note" />
//             </div>
//           </>
//         ),
//       },
//       rooms: {
//         title: "Add Room",
//         action: handleAddRoom,
//         fields: (
//           <>
//             <div className="grid gap-2">
//               <Label htmlFor="name">Room Name/Number</Label>
//               <Input id="name" name="name" required />
//             </div>
//             <div className="grid gap-2">
//               <Label htmlFor="floor">Floor</Label>
//               <Input id="floor" name="floor" type="number" min={1} defaultValue={1} required />
//             </div>
//             <div className="grid gap-2">
//               <Label htmlFor="note">Note (Optional)</Label>
//               <Textarea id="note" name="note" />
//             </div>
//           </>
//         ),
//       },
//       "room-detail": {
//         title: "Add Bed",
//         action: handleAddBed,
//         fields: (
//           <>
//             <div className="grid gap-2">
//               <Label htmlFor="name">Bed Name/Number</Label>
//               <Input id="name" name="name" required />
//             </div>
//             <div className="grid gap-2">
//               <Label htmlFor="note">Note (Optional)</Label>
//               <Textarea id="note" name="note" />
//             </div>
//           </>
//         ),
//       },
//     }

//     const current = dialogContent[viewMode]

//     return (
//       <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
//         <DialogTrigger asChild>
//           <Button size="sm" disabled={isPending}>
//             {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
//             Add {viewMode === "buildings" ? "Building" : viewMode === "rooms" ? "Room" : "Bed"}
//           </Button>
//         </DialogTrigger>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>{current.title}</DialogTitle>
//           </DialogHeader>
//           <form action={current.action} className="grid gap-4 py-4">
//             {current.fields}
//             <Button type="submit" disabled={isPending}>
//               {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
//               Add
//             </Button>
//           </form>
//         </DialogContent>
//       </Dialog>
//     )
//   }, [viewMode, isAddDialogOpen, isPending, selectedBuilding, selectedRoom])

//   return (
//     <MainLayout breadcrumbs={breadcrumbs} headerActions={headerActions}>
//       <div className="h-full overflow-hidden">
//         {viewMode === "buildings" && (
//           <BuildingsView buildings={buildings} onSelectBuilding={handleBuildingSelect} />
//         )}

//         {viewMode === "rooms" && selectedBuilding && (
//           <RoomsGridView
//             building={selectedBuilding}
//             rooms={rooms}
//             onSelectRoom={handleRoomSelect}
//           />
//         )}

//         {viewMode === "room-detail" && selectedRoom && selectedBuilding && (
//           <RoomDetailView
//             building={selectedBuilding}
//             room={selectedRoom}
//             beds={beds}
//             unassignedStudents={unassignedStudents}
//             onAssignStudent={handleAssignStudent}
//             onRemoveStudent={handleRemoveStudent}
//             isPending={isPending}
//           />
//         )}
//       </div>
//     </MainLayout>
//   )
// }