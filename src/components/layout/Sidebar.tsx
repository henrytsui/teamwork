"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { 
  Home, 
  Calendar, 
  FileText, 
  CheckSquare, 
  BarChart3, 
  Users, 
  Settings, 
  X,
  ChevronDown,
  ChevronRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

interface NavItem {
  title: string
  href?: string
  icon: React.ReactNode
  roles?: string[]
  children?: NavItem[]
}

const navigation: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: <Home className="h-5 w-5" />,
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: <Calendar className="h-5 w-5" />,
  },
  {
    title: "Leave Request",
    href: "/leave-request",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    title: "Approvals",
    href: "/approvals",
    icon: <CheckSquare className="h-5 w-5" />,
    roles: ["SUPERVISOR", "ADMIN"],
  },
  {
    title: "Reports",
    href: "/reports",
    icon: <BarChart3 className="h-5 w-5" />,
    roles: ["SUPERVISOR", "ADMIN"],
  },
  {
    title: "Admin",
    icon: <Settings className="h-5 w-5" />,
    roles: ["ADMIN"],
    children: [
      {
        title: "Users",
        href: "/admin/users",
        icon: <Users className="h-4 w-4" />,
      },
      {
        title: "Leave Types",
        href: "/admin/leave-types",
        icon: <FileText className="h-4 w-4" />,
      },
      {
        title: "Settings",
        href: "/admin/settings",
        icon: <Settings className="h-4 w-4" />,
      },
    ],
  },
]

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<string[]>(["Admin"])

  const { data: session } = useSession()
  const userRole = session?.user?.role || "EMPLOYEE"
  const user = session?.user

  if (!user) {
    return null
  }

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev =>
      prev.includes(title)
        ? prev.filter(item => item !== title)
        : [...prev, title]
    )
  }

  const isItemVisible = (item: NavItem) => {
    if (!item.roles) return true
    return item.roles.includes(userRole)
  }

  const renderNavItem = (item: NavItem, level = 0) => {
    if (!isItemVisible(item)) return null

    const isExpanded = expandedItems.includes(item.title)
    const hasChildren = item.children && item.children.length > 0
    const isActive = item.href ? pathname === item.href : false

    if (hasChildren) {
      return (
        <div key={item.title}>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-left font-normal",
              level > 0 && "ml-4 w-[calc(100%-1rem)]"
            )}
            onClick={() => toggleExpanded(item.title)}
          >
            {item.icon}
            <span className="ml-3 flex-1">{item.title}</span>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
          
          {isExpanded && item.children && (
            <div className="mt-1 space-y-1">
              {item.children.map(child => renderNavItem(child, level + 1))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Link key={item.title} href={item.href!} onClick={onClose}>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-left font-normal",
            level > 0 && "ml-4 w-[calc(100%-1rem)]",
            isActive && "bg-primary/10 text-primary font-medium"
          )}
        >
          {item.icon}
          <span className="ml-3">{item.title}</span>
        </Button>
      </Link>
    )
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 lg:hidden">
          <span className="text-lg font-semibold">Menu</span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          {navigation.map(item => renderNavItem(item))}
        </nav>

        {/* User info at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            <div className="font-medium">{user.name}</div>
            <div className="text-xs text-gray-500">{user.role}</div>
          </div>
        </div>
      </div>
    </>
  )
}