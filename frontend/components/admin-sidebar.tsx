"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import {
  TerminalSquareIcon,
  Settings2Icon,
  AwardIcon,
  LayoutDashboardIcon,
  FileBarChartIcon,
} from "lucide-react"

export function AdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [userData, setUserData] = useState({ name: "Admin", email: "admin@platform.com" })

  useEffect(() => {
    const stored = localStorage.getItem("user_profile")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUserData({
          name: parsed.name || "Admin Profile",
          email: parsed.email || "admin@platform.com"
        })
      } catch (e) {
        console.error("Error decoding user profile context:", e)
      }
    }
  }, [])

  const teamsData = [
    {
      name: "Exam Platform",
      logo: <Image src="/logo.png" alt="Logo" width={24} height={24} className="rounded-sm dark:invert" />,
      plan: "Academic Engine",
    }
  ]

  const navMain = [
    {
      title: "Administrative Management",
      url: "#",
      icon: (
        <div className="flex shrink-0 h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 group-hover/menu-button:bg-blue-500/20 transition-colors shadow-[0_0_10px_rgba(59,130,246,0.1)] group-data-[active=true]/menu-button:bg-transparent group-data-[active=true]/menu-button:border-transparent group-data-[active=true]/menu-button:text-primary-foreground group-data-[active=true]/menu-button:shadow-none">
          <TerminalSquareIcon className="h-4 w-4" />
        </div>
      ),
      isActive: true,
      items: [
        { title: "User Management", url: "/admin/users" },
        { title: "Classes & Groups", url: "/admin/classes" },
        { title: "Department Management", url: "/admin/departments" },
        { title: "Subject Management", url: "/admin/subjects" },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: (
        <div className="flex shrink-0 h-7 w-7 items-center justify-center rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20 group-hover/menu-button:bg-slate-500/20 transition-colors shadow-[0_0_10px_rgba(100,116,139,0.1)] group-data-[active=true]/menu-button:bg-transparent group-data-[active=true]/menu-button:border-transparent group-data-[active=true]/menu-button:text-primary-foreground group-data-[active=true]/menu-button:shadow-none">
          <Settings2Icon className="h-4 w-4" />
        </div>
      ),
      isActive: false,
      items: [
        { title: "My Profile", url: "/admin/profile" },
      ],
    },
  ]

  const targetProjects = [
    {
      name: "Global Reports",
      url: "#",
      icon: (
        <div className="flex shrink-0 h-6 w-6 items-center justify-center rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 shadow-[0_0_8px_rgba(243,63,94,0.1)]">
          <AwardIcon className="h-3.5 w-3.5" />
        </div>
      ),
    },
    {
      name: "System Logs",
      url: "#",
      icon: (
        <div className="flex shrink-0 h-6 w-6 items-center justify-center rounded-md bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20 shadow-[0_0_8px_rgba(100,116,139,0.1)]">
          <FileBarChartIcon className="h-3.5 w-3.5" />
        </div>
      ),
    },
  ]

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={teamsData} />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/50">
            General
          </SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Dashboard">
                <Link href="/admin" className="flex items-center gap-2 font-medium">
                  <div className="flex shrink-0 h-7 w-7 items-center justify-center rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20 shadow-[0_0_10px_rgba(236,72,153,0.1)]">
                    <LayoutDashboardIcon className="h-4 w-4" />
                  </div>
                  <span>Dashboard</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <NavMain items={navMain} />
        <NavProjects projects={targetProjects} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={{
          name: userData.name,
          email: userData.email,
          avatar: ""
        }} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
