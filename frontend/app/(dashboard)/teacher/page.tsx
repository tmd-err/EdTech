"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  TrendingUpIcon,
  PlusIcon,
  FileEditIcon,
  PlayCircleIcon,
  TargetIcon,
  ActivityIcon,
  UsersIcon,
  MessageSquareIcon,
  CalendarIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  FileSpreadsheetIcon,
  ArrowRightIcon,
  ClockIcon,
  BookOpenIcon,
  FileTextIcon
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"

import { SubmissionsChart } from "@/components/dashboard/SubmissionsChart"
import { TeacherDifficultyChart } from "@/components/dashboard/TeacherDifficultyChart"
import { dashboardService } from "@/services/dashboard"
import { ExamCalendarWidget } from "@/components/dashboard/ExamCalendarWidget"
import { TeacherDashboardStats } from "@/types/dashboard"

export default function AdvancedTeacherDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getTeacherStats()
        setStats(data)
      } catch (err) {
        console.error("Failed to load teacher dashboard statistics:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-6">
        <Skeleton className="h-10 w-64 mb-8 bg-zinc-200 dark:bg-zinc-800" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />)}
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-8 text-center text-zinc-500">
        Unable to load dashboard data.
      </div>
    )
  }

  // Aggregate the recent submissions into chart data
  const generateChartData = () => {
    if (!stats.recent_submissions || stats.recent_submissions.length === 0) {
      return [
        { date: 'Mon', passed: 0, failed: 0 },
        { date: 'Tue', passed: 0, failed: 0 },
        { date: 'Wed', passed: 0, failed: 0 },
        { date: 'Thu', passed: 0, failed: 0 },
        { date: 'Fri', passed: 0, failed: 0 }
      ]
    }

    const aggregated = stats.recent_submissions.reduce((acc, curr) => {
      const existing = acc.find(item => item.date === curr.date)
      if (existing) {
        curr.status === "Passed" ? existing.passed++ : existing.failed++
      } else {
        acc.push({
          date: curr.date,
          passed: curr.status === "Passed" ? 1 : 0,
          failed: curr.status === "Failed" ? 1 : 0
        })
      }
      return acc
    }, [] as { date: string, passed: number, failed: number }[])

    return aggregated.reverse()
  }

  const dynamicChartData = generateChartData()

  // Calculate generic pass/fail percentage
  const totalSubmissions = stats.recent_submissions?.length || 0
  const passedSubmissions = stats.recent_submissions?.filter(s => s.status === "Passed").length || 0
  const passRate = totalSubmissions > 0 ? Math.round((passedSubmissions / totalSubmissions) * 100) : 75

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-4 md:p-6 animate-in fade-in duration-300">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-slate-100 dark:border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
            Teacher Space
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Manage your courses, track your students in real time, and analyze academic performance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => router.push("/teacher/exams/create")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition-all duration-200 gap-2 cursor-pointer h-10 px-4"
          >
            <PlusIcon className="h-4 w-4" /> Create an Exam
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/teacher/exams")}
            className="border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-sm h-10 px-4 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <BookOpenIcon className="mr-2 h-4 w-4" /> Question Bank
          </Button>
        </div>
      </div>

      {/* CORE METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="bg-gradient-to-br from-blue-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">My Exams</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.my_exams_count}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Total managed exams</p>
            </div>
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <FileEditIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Active Exams</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.active_exams_count}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Online test sessions</p>
            </div>
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <PlayCircleIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Submitted Copies</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.total_student_attempts}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Assessment attempts</p>
            </div>
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <TargetIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Overall Average</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.average_class_score.toFixed(1)}/20</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Global class score</p>
            </div>
            <div className="p-3 bg-secondary/10 text-secondary rounded-xl">
              <ActivityIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DASHBOARD SECTIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT COLUMN: DAILY ACTION & QUICK CREATION */}
        <div className="lg:col-span-2 space-y-6">

          {/* ZONE 1: DAILY ACTION (IMMEDIATE PRIORITIES) */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold">Daily Actions</CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Immediate priorities and live sessions</CardDescription>
                </div>
                <Badge variant="destructive" className="font-bold px-2 py-0.5">
                  {stats.pending_grading_count || 3} Pending grading
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">

    
              {/* Pending and Upcoming Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="border border-slate-100 dark:border-zinc-900 rounded-xl p-4 bg-slate-50/50 dark:bg-zinc-900/50">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5 mb-3">
                    <CheckCircle2Icon className="h-3.5 w-3.5 text-amber-500" /> Pending Grading
                  </h4>
                  <ul className="space-y-2.5 text-sm">
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700 dark:text-zinc-300">Networks S1 - Practice</span>
                      <Badge variant="secondary" className="text-[10px] font-bold">2 copies</Badge>
                    </li>
                    <li className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700 dark:text-zinc-300">Algorithms S2 - Midterm</span>
                      <Badge variant="secondary" className="text-[10px] font-bold">1 copy</Badge>
                    </li>
                  </ul>
                  <Button size="sm" variant="ghost" className="w-full text-center text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 mt-4 cursor-pointer">
                    Go to grading
                  </Button>
                </div>

                <div className="border border-slate-100 dark:border-zinc-900 rounded-xl p-4 bg-slate-50/50 dark:bg-zinc-900/50">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5 mb-3">
                    <CalendarIcon className="h-3.5 w-3.5 text-blue-500" /> Upcoming Exams
                  </h4>
                  <ul className="space-y-2.5 text-xs">
                    {stats.upcoming_exams?.slice(0, 2).map((ue) => (
                      <li key={ue.id} className="flex flex-col gap-0.5">
                        <span className="font-semibold text-slate-700 dark:text-zinc-300 truncate">{ue.title}</span>
                        <div className="flex items-center justify-between text-slate-500 dark:text-zinc-500 font-medium">
                          <span>{ue.class}</span>
                          <span className="flex items-center gap-1"><ClockIcon className="h-3 w-3" /> {ue.starts_at}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* ZONE 2: QUICK CREATION & RECENT DRAFTS */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Recent Drafts & Shortcuts</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Quickly resume your ongoing exam drafts</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-dashed border-slate-200 dark:border-zinc-800 hover:border-blue-500/50 dark:hover:border-blue-500/50 rounded-xl p-4 transition-colors flex flex-col justify-between gap-3 bg-slate-50/20 dark:bg-zinc-900/5">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100">Add Questions</h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Enrich your question bank for upcoming class assessments.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push("/teacher/exams")}
                    className="w-fit text-xs font-semibold cursor-pointer border-slate-200 dark:border-zinc-800"
                  >
                    Add to folder
                  </Button>
                </div>

                <div className="border border-slate-100 dark:border-zinc-900 rounded-xl p-4 bg-slate-50/50 dark:bg-zinc-900/50 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <Badge variant="outline" className="bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20 text-[10px] font-bold uppercase">Draft</Badge>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-100">Digital Marketing Final Exam</h4>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-500 font-medium">Created 2 days ago • 15 configured questions</p>
                  </div>
                  <Button size="sm" className="bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-bold hover:bg-slate-800 dark:hover:bg-zinc-200 cursor-pointer">
                    Continue editing
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ZONE 3: SUBMISSIONS CHART */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-100 dark:border-zinc-900 pb-6">
              <div>
                <CardTitle className="text-lg font-bold">Exam Submissions</CardTitle>
                <CardDescription className="text-slate-500 dark:text-zinc-400 font-medium text-xs">Temporal distribution of recent passes and fails</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <SubmissionsChart data={dynamicChartData} />
            </CardContent>
          </Card>

          {/* ZONE 4: EXAM DIFFICULTY ANALYTICS */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-100 dark:border-zinc-900 pb-6">
              <div>
                <CardTitle className="text-lg font-bold">Exam Difficulty Analytics</CardTitle>
                <CardDescription className="text-slate-500 dark:text-zinc-400 font-medium text-xs">Averages and pass/fail rates per assessment</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <TeacherDifficultyChart data={stats.exam_difficulty_analytics || []} />
            </CardContent>
          </Card>

        </div>

        {/* RIGHT COLUMN: INSIGHTS, CLASSES, COMMUNICATION */}
        <div className="space-y-6">

          {/* ACADEMIC INSIGHTS ZONE */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Academic Insights</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Success indicators and critical points</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-6">

              {/* Pass/Fail Rate Progress */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-500 dark:text-zinc-400">Overall pass rate</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{passRate}%</span>
                </div>
                <Progress value={passRate} className="h-2 bg-slate-100 dark:bg-zinc-800 [&>div]:bg-emerald-500" />
              </div>

              {/* Problematic questions highlight */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <AlertTriangleIcon className="h-3.5 w-3.5 text-rose-500" /> Problematic Questions
                </h4>

                <div className="space-y-2.5">
                  {stats.problematic_questions?.map((q) => (
                    <div key={q.id} className="border border-rose-500/10 dark:border-rose-500/5 bg-rose-500/5 dark:bg-rose-500/5 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-400">{q.fail_rate}% fail rate</span>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500 truncate max-w-[120px]">{q.exam}</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-zinc-300 font-medium leading-relaxed">
                        "{q.question}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </CardContent>
          </Card>

          {/* ZONE 4: MANAGEMENT & CLASSES */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">My Classes & Groups</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Enrollment and division management</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="space-y-2.5">
                {stats.my_classes?.map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border border-slate-100 dark:border-zinc-900 rounded-xl bg-slate-50/30 dark:bg-zinc-900/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 dark:bg-zinc-900 rounded-lg text-slate-600 dark:text-zinc-400">
                        <UsersIcon className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-100">{c.name}</span>
                        <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase">{c.level}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-bold">{c.students_count} students</Badge>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-zinc-900">
                <Button size="sm" variant="ghost" className="justify-between text-xs font-bold text-slate-600 dark:text-zinc-400 h-9 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer">
                  <span>Export grades (CSV)</span>
                  <FileSpreadsheetIcon className="h-4 w-4 text-emerald-500" />
                </Button>
                <Button size="sm" variant="ghost" className="justify-between text-xs font-bold text-slate-600 dark:text-zinc-400 h-9 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer">
                  <span>Export grades (PDF)</span>
                  <FileTextIcon className="h-4 w-4 text-rose-500" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* ZONE 5: COMMUNICATION & STUDENT QUERIES */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Messages & Questions</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Student queries regarding exams</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="space-y-3">
                {stats.student_queries?.map((sq) => (
                  <div key={sq.id} className="border border-slate-100 dark:border-zinc-900 rounded-xl p-3 bg-slate-50/20 dark:bg-zinc-900/5 space-y-1.5 hover:border-slate-200 dark:hover:border-zinc-800 transition-colors">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 dark:text-zinc-500">
                      <span className="flex items-center gap-1 text-slate-700 dark:text-zinc-300 font-bold"><MessageSquareIcon className="h-3 w-3 text-blue-500" /> {sq.student_name}</span>
                      <span>{sq.date}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      "{sq.message}"
                    </p>
                    <div className="text-[9px] font-bold text-blue-600 dark:text-blue-400 text-right uppercase tracking-wider">
                      {sq.exam_title}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

      </div>

      {/* CALENDAR SECTION */}
      <div className="w-full mb-6">
        <ExamCalendarWidget />
      </div>

      {/* RECENT SUBMISSIONS TABLE */}
      <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
        <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
          <CardTitle className="text-lg font-bold">Recent Exam Submissions</CardTitle>
          <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Tracking of the latest copies submitted by your students</CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/50 dark:bg-zinc-900/50 border-b border-slate-100 dark:border-zinc-900 text-xs text-slate-500 dark:text-zinc-400 font-medium">
              <tr>
                <th className="p-4 font-bold">Student</th>
                <th className="p-4 font-bold">Exam</th>
                <th className="p-4 font-bold">Date</th>
                <th className="p-4 font-bold">Score</th>
                <th className="p-4 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-900">
              {stats.recent_submissions && stats.recent_submissions.length > 0 ? (
                stats.recent_submissions.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer">
                    <td className="p-4 font-bold text-slate-900 dark:text-zinc-50">{row.name}</td>
                    <td className="p-4 text-slate-600 dark:text-zinc-300">{row.exam}</td>
                    <td className="p-4 text-slate-500 dark:text-zinc-400 font-medium">{row.date}</td>
                    <td className="p-4 text-slate-700 dark:text-zinc-200 font-bold">{row.score}</td>
                    <td className="p-4 text-right">
                      <Badge
                        variant={row.status === "Passed" ? "success" : "destructive"}
                        className="font-bold"
                      >
                        {row.status === "Passed" ? "Passed" : "Failed"}
                      </Badge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-zinc-500 font-medium">
                    No recent submissions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

    </div>
  )
}