"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  BookOpenIcon,
  AwardIcon,
  TargetIcon,
  ActivityIcon,
  ClockIcon,
  ChevronRightIcon,
  PlayIcon,
  CheckCircle2Icon,
  TrendingUpIcon,
  MessageSquareIcon,
  CalendarIcon,
  BellIcon,
  ShieldCheckIcon,
  TrophyIcon
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"

import { dashboardService } from "@/services/dashboard"
import { ExamCalendarWidget } from "@/components/dashboard/ExamCalendarWidget"
import { StudentGradeTrendsChart } from "@/components/dashboard/StudentGradeTrendsChart"
import { StudentDashboardStats } from "@/types/dashboard"

export default function StudentDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<StudentDashboardStats | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getStudentStats()
        setStats(data)
      } catch (err) {
        console.error("Failed to load student dashboard statistics:", err)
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
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-[400px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-[400px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-8 text-center text-zinc-500">
        Unable to load student dashboard data.
      </div>
    )
  }

  // Calculate generic progress stats
  const passRate = stats.my_attempts_count > 0 ? Math.round((stats.passed_exams_count / stats.my_attempts_count) * 100) : 0

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-4 md:p-6 animate-in fade-in duration-300">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-slate-100 dark:border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
            My Student Space
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            View your ongoing assessments, track your class rank, and analyze your grade reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => router.push("/student/exams")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition-all duration-200 gap-2 cursor-pointer h-10 px-4"
          >
            <PlayIcon className="h-4 w-4 fill-current" /> Take an Exam
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/student/results")}
            className="border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-sm h-10 px-4 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <TrendingUpIcon className="mr-2 h-4 w-4" /> Grade Reports
          </Button>
        </div>
      </div>

      {/* CORE METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="bg-gradient-to-br from-blue-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Available Exams</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.available_exams_count}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Assessments to complete</p>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <BookOpenIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Attempts Made</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.my_attempts_count}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Total submitted copies</p>
            </div>
            <div className="p-3 bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-xl">
              <TargetIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Exams Passed</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.passed_exams_count}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Validated assessments</p>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <ShieldCheckIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/5 to-transparent border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Overall Average</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">{stats.average_score.toFixed(1)}/20</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Across all subjects</p>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
              <ActivityIcon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* MAIN LAYOUT SPLITS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT COLUMN: ACTIVE EXAMS & PERFORMANCE */}
        <div className="lg:col-span-2 space-y-6">

          {/* ZONE 1: ASSESSMENT MONITOR (AVAILABLE EXAMS) */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Available Exams</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Open assessments for your department. Click Start to begin.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {stats.upcoming_exams && stats.upcoming_exams.length > 0 ? (
                stats.upcoming_exams.map((exam) => {
                  const now = new Date();
                  const startsAt = new Date(exam.starts_at.replace(' ', 'T'));
                  const endsAt = new Date(exam.ends_at.replace(' ', 'T'));
                  const isLive = startsAt <= now && endsAt > now;

                  return (
                    <div
                      key={exam.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-xl border ${isLive ? 'border-emerald-500/30 bg-emerald-50/10 dark:bg-emerald-950/20' : 'border-slate-100 dark:border-zinc-900 bg-slate-50/40 dark:bg-zinc-900/10'} gap-4 transition-all duration-200`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                            {exam.subject}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-zinc-500 flex items-center gap-1 font-medium">
                            <ClockIcon className="h-3 w-3" /> {exam.duration} Min
                          </span>
                          {isLive && (
                            <span className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                              Live Now
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">{exam.title}</h3>
                        <p className="text-xs text-slate-400 dark:text-zinc-500 font-medium">
                          Due Date : <span className="font-semibold text-slate-600 dark:text-zinc-400">{endsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-5 justify-between sm:justify-start">
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Attempts</p>
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">{exam.attempts_left} remaining / {exam.max_attempts}</p>
                        </div>
                        <Button
                          onClick={() => router.push("/student/exams")}
                          className={`${isLive ? 'bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-500 dark:hover:bg-emerald-600' : 'bg-blue-600 hover:bg-blue-700 text-white dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200'} text-xs font-bold h-9 px-4 cursor-pointer`}
                        >
                          <PlayIcon className="mr-2 h-3.5 w-3.5 fill-current" /> Start
                        </Button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl text-zinc-500 font-medium">
                  No exams available at the moment.
                </div>
              )}
            </CardContent>
          </Card>

          {/* CALENDAR SECTION */}
          <div className="w-full">
            <ExamCalendarWidget />
          </div>

          {/* ZONE 2: PERFORMANCE TRENDS */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Grade Evolution</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Track your progress over time and by subject.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <StudentGradeTrendsChart data={stats.grade_trends || []} />
            </CardContent>
          </Card>

          {/* ZONE 3: ATTEMPTS HISTORY */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Grade History</CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Detailed results of your last submitted attempts.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="divide-y divide-slate-100 dark:divide-zinc-900">
                {stats.recent_attempts && stats.recent_attempts.length > 0 ? (
                  stats.recent_attempts.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 gap-4"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-100 truncate">{attempt.exam}</h4>
                        <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">{attempt.date}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-zinc-50">
                          {attempt.score}/{attempt.total_score}
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            attempt.status === "Passed"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-bold"
                              : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 font-bold"
                          }
                        >
                          {attempt.status === "Passed" ? "Passed" : "Failed"}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-zinc-500 font-medium">
                    You haven't taken any exams yet.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* RIGHT COLUMN: LEADERBOARD, NOTIFICATIONS, SHORTCUTS */}
        <div className="space-y-6">

          {/* ZONE 3: LEADERBOARD */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <TrophyIcon className="h-5 w-5 text-amber-500" /> My Exams History
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Scores of every exam you have successfully passed.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3.5">
                {[
                  { id: 101, exam: "Database Systems", date: "Jun 12, 2026", score: 18, total_score: 20 },
                  { id: 102, exam: "Web Development", date: "May 28, 2026", score: 19, total_score: 20 },
                  { id: 103, exam: "Advanced Algorithms", date: "Apr 15, 2026", score: 16, total_score: 20 }
                ].map((attempt) => {
                  return (
                    <div
                      key={`fake_passed_${attempt.id}`}
                      className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-900 last:border-0 last:pb-0 gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full flex items-center justify-center text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                          <ShieldCheckIcon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-100 truncate">
                            {attempt.exam}
                          </h4>
                          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium">
                            Validated on {attempt.date}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-zinc-50">
                          {attempt.score}/{attempt.total_score}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* ZONE 4: ANNOUNCEMENTS */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <BellIcon className="h-4 w-4 text-blue-500" /> Announcements & News
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-zinc-400">Administrative and school communications</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5">
              <div className="border border-slate-100 dark:border-zinc-900 rounded-xl p-3.5 bg-slate-50/20 dark:bg-zinc-900/5 space-y-1">
                <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-zinc-500 font-bold">
                  <span>ADMINISTRATION</span>
                  <span>2 hours ago</span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">Platform Maintenance</h4>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed font-medium">
                  The platform will be unavailable this Saturday from 10:00 PM to 02:00 AM for system updates.
                </p>
              </div>
              <div className="border border-slate-100 dark:border-zinc-900 rounded-xl p-3.5 bg-slate-50/20 dark:bg-zinc-900/5 space-y-1">
                <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-zinc-500 font-bold">
                  <span>EXAM TEACHER</span>
                  <span>Yesterday</span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">Network Exam Grades S1</h4>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed font-medium">
                  The results of the S1 networks exam have been published. You can view them from your space.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* ZONE 5: QUICK ACTIONS */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 shadow-sm">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-900 pb-4">
              <CardTitle className="text-lg font-bold">Quick Shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-2.5">
              <Button
                variant="outline"
                onClick={() => router.push("/student/exams")}
                className="flex items-center justify-between h-11 px-4 border-slate-200 hover:border-slate-400 dark:border-zinc-800 dark:hover:border-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold cursor-pointer text-xs"
              >
                <span className="flex items-center gap-2">
                  <BookOpenIcon className="h-4 w-4 text-slate-500" /> View all my exams
                </span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/student/profile")}
                className="flex items-center justify-between h-11 px-4 border-slate-200 hover:border-slate-400 dark:border-zinc-800 dark:hover:border-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold cursor-pointer text-xs"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2Icon className="h-4 w-4 text-slate-500" /> Set up my academic profile
                </span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

        </div>

      </div>

    </div>
  )
}