"use client"

import { BuildingWithStats } from "@/types/room-allocation"
import { Card, CardContent } from "@/components/ui/card"
import { Building as BuildingIcon } from "lucide-react"

// interface BuildingsViewProps {
//   buildings: Building[]
//   onSelectBuilding: (building: Building) => void
// }

interface BuildingsViewProps {
  buildings: BuildingWithStats[]
  onSelectBuilding: (building: BuildingWithStats) => void
}

export function BuildingsView({ buildings, onSelectBuilding }: BuildingsViewProps) {
  return (
    <div className="h-full overflow-auto p-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {buildings.map((building) => {
          // const occupancyPercent = Math.round(
          //   (building.currentOccupancy / building.totalCapacity) * 100
          // )
          // Update occupancy calculation
          const occupancyPercent = building.totalBeds > 0
            ? Math.round((building.occupiedBeds / building.totalBeds) * 100)
            : 0

          return (
            <Card
              key={building.id}
              className="cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] hover:border-primary group"
              onClick={() => onSelectBuilding(building)}
            >
              <CardContent className="p-4">
                {/* Header: Code & Icon */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold px-2 py-1 bg-primary/10 text-primary rounded">
                    xx
                  </span>
                  <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                    <BuildingIcon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-2 text-sm">
                  {/* <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Rooms</span>
                    <span className="font-medium">{building.totalRooms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Floors</span>
                    <span className="font-medium">{building.floors}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Occupancy</span>
                    <span className="font-medium">{occupancyPercent}%</span>
                  </div> */}
                  {/* // Update stats display */}
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Rooms</span>
                    <span className="font-medium">{building.totalRooms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Floors</span>
                    <span className="font-medium">{building.noOfFloor}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Beds</span>
                    <span className="font-medium">{building.occupiedBeds}/{building.totalBeds}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}





// "use client"

// import { Building } from "@/types/room-allocation"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// // import { Progress } from "@/components/ui/progress"
// import { Building as BuildingIcon, Users, DoorOpen, Layers } from "lucide-react"

// interface BuildingsViewProps {
//   buildings: Building[]
//   onSelectBuilding: (building: Building) => void
// }

// export function BuildingsView({ buildings, onSelectBuilding }: BuildingsViewProps) {
//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h2 className="text-2xl font-bold">Select a Building</h2>
//           <p className="text-muted-foreground">
//             Choose a building to view and manage room allocations
//           </p>
//         </div>
//         <Badge variant="secondary" className="text-sm">
//           {buildings.length} Buildings
//         </Badge>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
//         {buildings.map((building) => {
//           const occupancyPercent = Math.round(
//             (building.currentOccupancy / building.totalCapacity) * 100
//           )
//           const roomOccupancyPercent = Math.round(
//             (building.occupiedRooms / building.totalRooms) * 100
//           )

//           const getStatusColor = (percent: number) => {
//             if (percent >= 90) return "text-red-500"
//             if (percent >= 70) return "text-yellow-500"
//             return "text-green-500"
//           }

//           const getProgressColor = (percent: number) => {
//             if (percent >= 90) return "bg-red-500"
//             if (percent >= 70) return "bg-yellow-500"
//             return "bg-green-500"
//           }

//           return (
//             <Card
//               key={building.id}
//               className="cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] hover:border-primary"
//               onClick={() => onSelectBuilding(building)}
//             >
//               <CardHeader className="pb-2">
//                 <div className="flex items-center justify-between">
//                   <div className="p-2 rounded-lg bg-primary/10">
//                     <BuildingIcon className="h-6 w-6 text-primary" />
//                   </div>
//                   <Badge variant="outline">{building.code}</Badge>
//                 </div>
//                 <CardTitle className="mt-3">{building.name}</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 {/* Stats Grid */}
//                 <div className="grid grid-cols-2 gap-3 text-sm">
//                   <div className="flex items-center gap-2">
//                     <DoorOpen className="h-4 w-4 text-muted-foreground" />
//                     <span className="text-muted-foreground">Rooms:</span>
//                     <span className="font-medium">
//                       {building.occupiedRooms}/{building.totalRooms}
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Layers className="h-4 w-4 text-muted-foreground" />
//                     <span className="text-muted-foreground">Floors:</span>
//                     <span className="font-medium">{building.floors}</span>
//                   </div>
//                   <div className="flex items-center gap-2 col-span-2">
//                     <Users className="h-4 w-4 text-muted-foreground" />
//                     <span className="text-muted-foreground">Occupancy:</span>
//                     <span className={`font-medium ${getStatusColor(occupancyPercent)}`}>
//                       {building.currentOccupancy}/{building.totalCapacity}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Progress Bar */}
//                 <div className="space-y-2">
//                   <div className="flex justify-between text-sm">
//                     <span className="text-muted-foreground">Capacity</span>
//                     <span className={`font-medium ${getStatusColor(occupancyPercent)}`}>
//                       {occupancyPercent}%
//                     </span>
//                   </div>
//                   <div className="h-2 rounded-full bg-secondary overflow-hidden">
//                     <div
//                       className={`h-full transition-all ${getProgressColor(occupancyPercent)}`}
//                       style={{ width: `${occupancyPercent}%` }}
//                     />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           )
//         })}
//       </div>
//     </div>
//   )
// }