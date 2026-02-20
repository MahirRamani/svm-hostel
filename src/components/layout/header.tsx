"use client"

import { useState } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Loader2 } from "lucide-react"
import { Fragment } from "react"

interface BreadcrumbItemType {
  label: string
  href?: string
  onClick?: () => void | Promise<void>
}

interface HeaderProps {
  breadcrumbs: BreadcrumbItemType[]
  actions?: React.ReactNode
}

export function Header({ breadcrumbs, actions }: HeaderProps) {
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null)

  const handleClick = async (crumb: BreadcrumbItemType, index: number) => {
    if (crumb.onClick) {
      setLoadingIndex(index)
      try {
        await crumb.onClick()
      } finally {
        setLoadingIndex(null)
      }
    }
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />

      <div className="flex flex-1 items-center justify-between">
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => (
              <Fragment key={index}>
                <BreadcrumbItem>
                  {index < breadcrumbs.length - 1 ? (
                    <BreadcrumbLink
                      href={crumb.href || "#"}
                      onClick={(e) => {
                        if (crumb.onClick) {
                          e.preventDefault()
                          handleClick(crumb, index)
                        }
                      }}
                      className="cursor-pointer flex items-center gap-1"
                    >
                      {loadingIndex === index && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {crumb.label}
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>

        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}


// "use client"

// import { SidebarTrigger } from "@/components/ui/sidebar"
// import { Separator } from "@/components/ui/separator"
// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbLink,
//   BreadcrumbList,
//   BreadcrumbPage,
//   BreadcrumbSeparator,
// } from "@/components/ui/breadcrumb"
// import { Fragment } from "react"

// interface BreadcrumbItemType {
//   label: string
//   href?: string
//   onClick?: () => void
// }

// interface HeaderProps {
//   breadcrumbs: BreadcrumbItemType[]
//   actions?: React.ReactNode
// }

// export function Header({ breadcrumbs, actions }: HeaderProps) {
//   return (
//     <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
//       <SidebarTrigger className="-ml-1" />
//       <Separator orientation="vertical" className="mr-2 h-4" />

//       <div className="flex flex-1 items-center justify-between">
//         <Breadcrumb>
//           <BreadcrumbList>
//             {breadcrumbs?.map((crumb, index) => (
//               <Fragment key={index}>
//                 <BreadcrumbItem>
//                   {index < breadcrumbs.length - 1 ? (
//                     <BreadcrumbLink
//                       href={crumb.href || "#"}
//                       onClick={(e) => {
//                         if (crumb.onClick) {
//                           e.preventDefault()
//                           crumb.onClick()
//                         }
//                       }}
//                       className="cursor-pointer"
//                     >
//                       {crumb.label}
//                     </BreadcrumbLink>
//                   ) : (
//                     <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
//                   )}
//                 </BreadcrumbItem>
//                 {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
//               </Fragment>
//             ))}
//           </BreadcrumbList>
//         </Breadcrumb>

//         {/* Actions passed from page */}
//         {actions && <div className="flex items-center gap-2">{actions}</div>}
//       </div>
//     </header>
//   )
// }




// // "use client"

// // import { usePathname } from "next/navigation"
// // import { SidebarTrigger } from "@/components/ui/sidebar"
// // import { Separator } from "@/components/ui/separator"
// // import {
// //   Breadcrumb,
// //   BreadcrumbItem,
// //   BreadcrumbLink,
// //   BreadcrumbList,
// //   BreadcrumbPage,
// //   BreadcrumbSeparator,
// // } from "@/components/ui/breadcrumb"
// // import { getTabByHref } from "@/lib/tab-registry"
// // import React from "react"

// // interface HeaderProps {
// //   title?: string
// //   subtitle?: string
// //   breadcrumbs?: { label: string; href?: string }[]
// //   children?: React.ReactNode
// // }

// // export function Header({ title, subtitle, breadcrumbs, children }: HeaderProps) {
// //   const pathname = usePathname()
// //   const currentTab = getTabByHref(pathname)

// //   // Auto-generate breadcrumbs if not provided
// //   const defaultBreadcrumbs = [
// //     { label: "Home", href: "/dashboard" },
// //     ...(currentTab ? [{ label: currentTab.name }] : []),
// //   ]

// //   const finalBreadcrumbs = breadcrumbs || defaultBreadcrumbs
// //   const pageTitle = title || currentTab?.name || "Dashboard"
// //   const pageSubtitle = subtitle || currentTab?.description

// //   return (
// //     <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
// //       <SidebarTrigger className="-ml-1" />
// //       <Separator orientation="vertical" className="mr-2 h-4" />

// //       <div className="flex flex-1 items-center justify-between">
// //         <div className="flex flex-col gap-0.5">
// //           {/* <Breadcrumb>
// //             <BreadcrumbList>
// //               {finalBreadcrumbs.map((crumb, index) => (
// //                 <BreadcrumbItem key={index}>
// //                   {index < finalBreadcrumbs.length - 1 ? (
// //                     <>
// //                       <BreadcrumbLink href={crumb.href || "#"}>
// //                         {crumb.label}
// //                       </BreadcrumbLink>
// //                       <BreadcrumbSeparator />
// //                     </>
// //                   ) : (
// //                     <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
// //                   )}
// //                 </BreadcrumbItem>
// //               ))}
// //             </BreadcrumbList>
// //           </Breadcrumb> */}

// //           <Breadcrumb>
// //             <BreadcrumbList>
// //                 {finalBreadcrumbs.map((crumb, index) => (
// //                 <React.Fragment key={index}>
// //                     <BreadcrumbItem>
// //                     {index < finalBreadcrumbs.length - 1 ? (
// //                         <BreadcrumbLink href={crumb.href || "#"}>
// //                         {crumb.label}
// //                         </BreadcrumbLink>
// //                     ) : (
// //                         <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
// //                     )}
// //                     </BreadcrumbItem>
// //                     {index < finalBreadcrumbs.length - 1 && <BreadcrumbSeparator />}
// //                 </React.Fragment>
// //                 ))}
// //             </BreadcrumbList>
// //           </Breadcrumb>

// //           <div className="flex items-center gap-2">
// //             <h1 className="text-lg font-semibold">{pageTitle}</h1>
// //             {pageSubtitle && (
// //               <span className="text-sm text-muted-foreground">
// //                 — {pageSubtitle}
// //               </span>
// //             )}
// //           </div>
// //         </div>

// //         {/* Right side actions */}
// //         {children && <div className="flex items-center gap-2">{children}</div>}
// //       </div>
// //     </header>
// //   )
// // }