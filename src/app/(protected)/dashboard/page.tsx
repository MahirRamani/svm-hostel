import { auth } from "@/auth/auth"
import MainLayout from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Building, Bed, CalendarCheck, Cake, TrendingUp } from "lucide-react"

export default async function DashboardPage() {
  const session = await auth()

  const stats = [
    { title: "Total Students", value: "1,234", icon: Users, color: "bg-blue-500", change: "+12%" },
    { title: "Buildings", value: "8", icon: Building, color: "bg-green-500", change: "+2" },
    { title: "Rooms Occupied", value: "456", icon: Bed, color: "bg-purple-500", change: "89%" },
    { title: "Present Today", value: "1,100", icon: CalendarCheck, color: "bg-orange-500", change: "89%" },
    { title: "Birthdays Today", value: "5", icon: Cake, color: "bg-pink-500", change: "" },
    { title: "New Admissions", value: "23", icon: TrendingUp, color: "bg-teal-500", change: "This week" },
  ]

  return (
    <MainLayout
      title="Dashboard"
      subtitle={`Welcome back, ${session?.user?.name}!`}
    >
      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  {stat.change && (
                    <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Add more dashboard widgets here */}
      </div>
    </MainLayout>
  )
}


// import { auth } from "@/auth/auth";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Users, Building, Bed, CalendarCheck } from "lucide-react";

// export default async function DashboardPage() {
//   const session = await auth();

//   console.log('Session:', session);
//   console.log('Session JSON:', JSON.stringify(session, null, 2));

//   const stats = [
//     { title: "Total Students", value: "1,234", icon: Users, color: "bg-blue-500" },
//     { title: "Buildings", value: "8", icon: Building, color: "bg-green-500" },
//     { title: "Rooms Occupied", value: "456", icon: Bed, color: "bg-purple-500" },
//     { title: "Present Today", value: "1,100", icon: CalendarCheck, color: "bg-orange-500" },
//   ];

//   return (
//     <div className="p-6">
//       <div className="mb-6">
//         <h1 className="text-2xl font-bold">Dashboard</h1>
//         <p className="text-gray-600">Welcome back, {session?.user?.username}!</p>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {stats.map((stat) => {
//           const Icon = stat.icon;
//           return (
//             <Card key={stat.title}>
//               <CardHeader className="flex flex-row items-center justify-between pb-2">
//                 <CardTitle className="text-sm font-medium text-gray-600">
//                   {stat.title}
//                 </CardTitle>
//                 <div className={`p-2 rounded-lg ${stat.color}`}>
//                   <Icon className="h-4 w-4 text-white" />
//                 </div>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-2xl font-bold">{stat.value}</p>
//               </CardContent>
//             </Card>
//           );
//         })}
//       </div>
//     </div>
//   );
// }