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
  LayersIcon,
  Settings2Icon,
  CalendarIcon,
  LayoutDashboardIcon,
  BookOpenIcon,
} from "lucide-react"

export function StudentSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [userData, setUserData] = useState({ name: "Student", email: "student@platform.com" })

  useEffect(() => {
    const stored = localStorage.getItem("user_profile")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUserData({
          name: parsed.name || "Student Profile",
          email: parsed.email || "student@platform.com"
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
      title: "Student Space",
      url: "#",
      icon: (
        <div className="flex shrink-0 h-7 w-7 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 group-hover/menu-button:bg-violet-500/20 transition-colors shadow-[0_0_10px_rgba(139,92,246,0.1)] group-data-[active=true]/menu-button:bg-transparent group-data-[active=true]/menu-button:border-transparent group-data-[active=true]/menu-button:text-primary-foreground group-data-[active=true]/menu-button:shadow-none">
          <LayersIcon className="h-4 w-4" />
        </div>
      ),
      isActive: true,
      items: [
        { title: "My Exams", url: "/student/exams" },
        { title: "View My Grades", url: "/student/results" },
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
        { title: "My Profile", url: "/student/profile" },
      ],
    },
  ]

  const targetProjects = [
    {
      name: "My Calendar",
      url: "/student/calendar",
      icon: (
        <div className="flex shrink-0 h-6 w-6 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.1)]">
          <CalendarIcon className="h-3.5 w-3.5" />
        </div>
      ),
    },
    {
      name: "Study Materials",
      url: "#",
      icon: (
        <div className="flex shrink-0 h-6 w-6 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.1)]">
          <BookOpenIcon className="h-3.5 w-3.5" />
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
                <Link href="/student" className="flex items-center gap-2 font-medium">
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
