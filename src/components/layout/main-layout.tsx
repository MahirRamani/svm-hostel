"use client"

import { Header } from "./header"

interface BreadcrumbItem {
  label: string
  href?: string
  onClick?: () => void
}

interface MainLayoutProps {
  breadcrumbs: BreadcrumbItem[]
  headerActions?: React.ReactNode
  children: React.ReactNode
}

export default function MainLayout({
  breadcrumbs,
  headerActions,
  children,
}: MainLayoutProps) {
  return (
    <div className="flex flex-1 flex-col h-screen">
      <Header breadcrumbs={breadcrumbs} actions={headerActions} />
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  )
}


// "use client"

// import { Header } from "./header"

// interface MainLayoutProps {
//   title?: string
//   subtitle?: string
//   breadcrumbs?: { label: string; href?: string }[]
//   headerActions?: React.ReactNode
//   children: React.ReactNode
// }

// export default function MainLayout({
//   title,
//   subtitle,
//   breadcrumbs,
//   headerActions,
//   children,
// }: MainLayoutProps) {
//   return (
//     <div className="flex flex-1 flex-col">
//       <Header
//         title={title}
//         subtitle={subtitle}
//         breadcrumbs={breadcrumbs}
//       >
//         {headerActions}
//       </Header>
//       <main className="flex-1 overflow-auto">{children}</main>
//     </div>
//   )
// }