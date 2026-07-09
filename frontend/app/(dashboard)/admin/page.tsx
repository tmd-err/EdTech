"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  GraduationCapIcon,
  LayersIcon,
  BookOpenIcon,
  UsersIcon,
  PlusIcon,
  ChevronRightIcon,
  ActivityIcon,
  CheckCircle2Icon,
  ShieldCheckIcon,
  SettingsIcon,
  DatabaseIcon,
  FolderTreeIcon,
  BarChart4Icon,
  NetworkIcon
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { dashboardService } from "@/services/dashboard"
import { ExamCalendarWidget } from "@/components/dashboard/ExamCalendarWidget"
import { AdminDashboardStats } from "@/types/dashboard"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

export default function AdminDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<AdminDashboardStats | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getAdminStats()
        setStats(data)
      } catch (err) {
        console.error("Failed to load admin dashboard statistics:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64 bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-10 w-36 bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12">
          <Skeleton className="lg:col-span-8 h-[400px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="lg:col-span-4 h-[400px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-8 text-center text-zinc-500">
        Unable to load admin dashboard data.
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-4 md:p-6 animate-in fade-in duration-300">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-heading font-extrabold tracking-tight text-foreground">
            Command Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor platform security, departments, and student engagement in real time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="hidden sm:flex bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-bold px-3 py-1 gap-1.5 h-10 items-center justify-center">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Operational
          </Badge>
          <Button
            onClick={() => router.push("/admin/users")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition-all duration-200 gap-2 cursor-pointer h-10 px-4"
          >
            <PlusIcon className="h-4 w-4" /> New User
          </Button>
        </div>
      </div>

      {/* CORE METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="bg-card text-card-foreground border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <GraduationCapIcon className="h-24 w-24" />
          </div>
          <CardContent className="p-6 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
                <GraduationCapIcon className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="border-blue-500/20 text-blue-600 dark:text-blue-400 bg-blue-500/10 text-[10px] font-bold uppercase tracking-widest">Global</Badge>
            </div>
            <div>
              <h3 className="text-3xl font-heading font-extrabold tracking-tight text-foreground">{stats.total_students}</h3>
              <p className="text-xs font-semibold text-muted-foreground mt-1 uppercase tracking-wider">Enrolled Students</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card text-card-foreground border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <UsersIcon className="h-24 w-24" />
          </div>
          <CardContent className="p-6 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-xl">
                <UsersIcon className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="border-violet-500/20 text-violet-600 dark:text-violet-400 bg-violet-500/10 text-[10px] font-bold uppercase tracking-widest">Active</Badge>
            </div>
            <div>
              <h3 className="text-3xl font-heading font-extrabold tracking-tight text-foreground">{stats.total_teachers}</h3>
              <p className="text-xs font-semibold text-muted-foreground mt-1 uppercase tracking-wider">Teaching Staff</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card text-card-foreground border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <NetworkIcon className="h-24 w-24" />
          </div>
          <CardContent className="p-6 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
                <LayersIcon className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="text-3xl font-heading font-extrabold tracking-tight text-foreground">{stats.total_departments}</h3>
              <p className="text-xs font-semibold text-muted-foreground mt-1 uppercase tracking-wider">Managed Departments</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card text-card-foreground border-border shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <BookOpenIcon className="h-24 w-24" />
          </div>
          <CardContent className="p-6 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <BookOpenIcon className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="border-emerald-500/20 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 text-[10px] font-bold uppercase tracking-widest">Live</Badge>
            </div>
            <div>
              <h3 className="text-3xl font-heading font-extrabold tracking-tight text-foreground">{stats.active_exams_count}</h3>
              <p className="text-xs font-semibold text-muted-foreground mt-1 uppercase tracking-wider">Exams in Progress</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DASHBOARD SECTIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: PERFORMANCE CHART */}
        <div className="lg:col-span-9 space-y-6">
          <Card className="bg-card text-card-foreground border-border">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-500/10 rounded-md">
                  <BarChart4Icon className="h-4 w-4 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold">Academic Yield by Department</CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Cross-tracking of pass, fail, and absenteeism rates.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 h-[350px]">
              {stats.exams_by_department && stats.exams_by_department.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.exams_by_department} margin={{ top: 20, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-zinc-800/80" />
                    <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} dx={-10} />
                    <Tooltip
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                      itemStyle={{ color: '#e4e4e7', fontWeight: 600, fontSize: '13px' }}
                      labelStyle={{ color: '#a1a1aa', fontWeight: 700, marginBottom: '6px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '20px' }} />
                    <Bar name="Passed" dataKey="passed" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} maxBarSize={100} />
                    <Bar name="Failed" dataKey="failed" stackId="a" fill="#f43f5e" radius={[0, 0, 0, 0]} maxBarSize={100} />
                    <Bar name="Absent" dataKey="absent" stackId="a" fill="#334155" radius={[4, 4, 0, 0]} maxBarSize={100} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-zinc-500 font-medium border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                  No exam data available at the moment.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: RECENT ACTIVITIES FEED */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="bg-card text-card-foreground border-border h-full">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold">System Feed</CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Recent platform events</CardDescription>
                </div>
                <div className="p-1.5 bg-slate-100 dark:bg-zinc-900 rounded-md">
                  <ActivityIcon className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="relative">
                {/* Timeline vertical line */}
                <div className="absolute top-0 bottom-0 left-3 w-[2px] bg-slate-100 dark:bg-zinc-900/60 z-0"></div>

                <div className="space-y-6 relative z-10">
                  {stats.recent_activities && stats.recent_activities.length > 0 ? (
                    stats.recent_activities.map((activity) => (
                      <div key={activity.id} className="flex gap-4 group">
                        <div className={`mt-0.5 shrink-0 rounded-full border-2 border-white dark:border-zinc-950 w-6 h-6 flex items-center justify-center z-10 ${activity.type === 'user_registered'
                            ? 'bg-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.1)] dark:shadow-[0_0_0_4px_rgba(59,130,246,0.15)]'
                            : 'bg-violet-500 shadow-[0_0_0_4px_rgba(139,92,246,0.1)] dark:shadow-[0_0_0_4px_rgba(139,92,246,0.15)]'
                          }`}>
                          {activity.type === 'user_registered' ? (
                            <UsersIcon className="h-3 w-3 text-white" strokeWidth={3} />
                          ) : (
                            <CheckCircle2Icon className="h-3 w-3 text-white" strokeWidth={3} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5 border border-transparent group-hover:border-slate-100 dark:group-hover:border-zinc-800 p-2.5 -mx-2.5 -mt-2.5 rounded-xl transition-all hover:bg-slate-50/50 dark:hover:bg-zinc-900/30">
                          <p className="text-sm font-semibold text-slate-800 dark:text-zinc-100 line-clamp-2 leading-relaxed">
                            {activity.description}
                          </p>
                          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-1.5">
                            {activity.date}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-zinc-500 font-medium bg-slate-50/50 dark:bg-zinc-900/30 rounded-xl">
                      No activity recorded.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* CALENDAR SECTION */}
      <div className="w-full">
        <ExamCalendarWidget />
      </div>

      {/* QUICK ACCESS CONTROLS SECTION */}
      <div>
        <h2 className="text-lg font-heading font-bold tracking-tight text-foreground mb-4 px-1">Operational Supervision</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card
            onClick={() => router.push("/admin/users")}
            className="bg-card text-card-foreground border-border hover:border-blue-500/50 cursor-pointer transition-colors group shadow-sm"
          >
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">User Accounts</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase mt-0.5">Access & Permissions</p>
                </div>
              </div>
              <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
            </CardContent>
          </Card>

          <Card
            onClick={() => router.push("/admin/departments")}
            className="bg-card text-card-foreground border-border hover:border-amber-500/50 cursor-pointer transition-colors group shadow-sm"
          >
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl group-hover:scale-110 transition-transform">
                  <FolderTreeIcon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">Department Structure</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase mt-0.5">Academic Hierarchy</p>
                </div>
              </div>
              <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
            </CardContent>
          </Card>

          <Card
            onClick={() => router.push("/admin/subjects")}
            className="bg-card text-card-foreground border-border hover:border-emerald-500/50 cursor-pointer transition-colors group shadow-sm"
          >
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
                  <DatabaseIcon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">Subject Database</h4>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase mt-0.5">Course Catalog</p>
                </div>
              </div>
              <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-emerald-500 transition-colors" />
            </CardContent>
          </Card>


        </div>
      </div>

    </div>
  )
}