"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeftIcon,
  TrendingUpIcon,
  AwardIcon,
  UsersIcon,
  BookOpenIcon,
  PercentIcon,
  HelpCircleIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  XCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StatCard } from "@/components/dashboard/StatCard"
import { ExamService } from "@/services/exams"
import { ExamAnalyticsData } from "@/types/exams"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts"

export default function ExamAnalyticsPage() {
  const params = useParams()
  const router = useRouter()
  const examId = Number(params.id)

  const [data, setData] = useState<ExamAnalyticsData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await ExamService.getAnalytics(examId)
        setData(response.data)
      } catch (err: any) {
        console.error("Failed to load exam analytics:", err)
        setError(err.message || "Failed to load exam analytics.")
      } finally {
        setLoading(false)
      }
    }

    if (examId) {
      fetchAnalytics()
    }
  }, [examId])

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div>
            <Skeleton className="h-8 w-64 bg-zinc-200 dark:bg-zinc-800" />
            <Skeleton className="h-4 w-40 mt-2 bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          ))}
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-[1600px] mx-auto space-y-4">
        <Button variant="ghost" onClick={() => router.back()} className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white">
          <ArrowLeftIcon className="mr-2 h-4 w-4" /> Back to exams
        </Button>
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl p-6 text-center text-red-600 dark:text-red-400 font-medium">
          {error || "An error occurred while loading analytics."}
        </div>
      </div>
    )
  }

  const { exam, global_results, questions_performance, frequent_errors } = data

  // Prepare chart data for score distribution
  const distributionChartData = [
    { name: "Insufficient (<50% pass)", count: global_results.distribution.insufficient, color: "#f43f5e" },
    { name: "Not acquired (< pass)", count: global_results.distribution.failed, color: "#cbd5e1" },
    { name: "Passed (>= pass)", count: global_results.distribution.passed, color: "#10b981" },
    { name: "Excellent (>=80% total)", count: global_results.distribution.excellent, color: "#8b5cf6" },
  ]

  const hasSubmissions = global_results.total_attempts > 0

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-2 md:p-6">

      {/* Back & Header */}
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.push("/teacher/exams")} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 pl-0">
          <ArrowLeftIcon className="mr-2 h-4 w-4" /> Back to exams
        </Button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-zinc-900 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                Exam Analytics: {exam.title}
              </h1>
              <Badge variant="outline" className="bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-200 uppercase font-bold text-[10px]">
                {exam.status}
              </Badge>
            </div>
            <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium">
              {exam.subject} · {exam.department} · Passing score: {exam.passing_score}/{exam.total_score}
            </p>
          </div>
        </div>
      </div>

      {!hasSubmissions ? (
        <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-zinc-900 rounded-full text-slate-400">
              <UsersIcon className="h-10 w-10" />
            </div>
            <div className="max-w-md">
              <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">No submissions received</h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1 font-medium">
                This exam has not been taken by any students yet. Success statistics and question analytics will be displayed as soon as a copy is submitted.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* 1. Global Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title="Participants"
              value={global_results.total_attempts}
              icon={UsersIcon}
              description="Submitted copies"
            />
            <StatCard
              title="Pass Rate"
              value={`${global_results.success_rate}%`}
              icon={PercentIcon}
              description="Score >= passing score"
            />
            <StatCard
              title="Average Score"
              value={`${global_results.average_score}/${exam.total_score}`}
              icon={TrendingUpIcon}
              description="Class average"
            />
            <StatCard
              title="Maximum Score"
              value={`${global_results.max_score}/${exam.total_score}`}
              icon={AwardIcon}
              description="Best score obtained"
            />
            <StatCard
              title="Minimum Score"
              value={`${global_results.min_score}/${exam.total_score}`}
              icon={BookOpenIcon}
              description="Lowest score obtained"
            />
          </div>

          {/* 2. Global Results & Score Distribution Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Distribution Graph */}
            <Card className="lg:col-span-7 bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900 dark:text-zinc-50">Score Distribution</CardTitle>
                <CardDescription className="text-slate-500 dark:text-zinc-400 font-medium">Number of students per performance tier.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-zinc-800" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5' }}
                      itemStyle={{ color: '#e4e4e7' }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={45}>
                      {distributionChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Frequent Misconceptions (Errors) */}
            <Card className="lg:col-span-5 bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900 dark:text-zinc-50 flex items-center gap-2">
                    <AlertTriangleIcon className="h-5 w-5 text-amber-500" /> Traps & Frequent Errors
                  </CardTitle>
                  <CardDescription className="text-slate-500 dark:text-zinc-400 font-medium">Most frequently selected incorrect choices.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {frequent_errors && frequent_errors.length > 0 ? (
                    frequent_errors.map((error, idx) => (
                      <div key={idx} className="p-3 border border-slate-100 dark:border-zinc-900 rounded-xl bg-slate-50/50 dark:bg-zinc-900/20 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Question #{idx + 1}</p>
                          <Badge variant="outline" className="bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30 text-[10px] font-bold">
                            Selected by {error.error_rate}%
                          </Badge>
                        </div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200 line-clamp-2">{error.question_content}</p>
                        <div className="bg-white dark:bg-zinc-950 border border-slate-150 dark:border-zinc-900 rounded-lg p-2 flex items-center gap-2">
                          <XCircleIcon className="h-4 w-4 text-rose-500 shrink-0" />
                          <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold truncate">{error.wrong_choice_content}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-zinc-500 font-medium">
                      No repetitive errors detected.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>

          {/* 3. Question Performance Breakdowns */}
          <Card className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900 dark:text-zinc-50">Question Performance Analysis</CardTitle>
              <CardDescription className="text-slate-500 dark:text-zinc-400 font-medium">
                Individual success rate for each question asked. Click on a question to see the response details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {questions_performance.map((q, idx) => {
                  const isExpanded = expandedQuestion === q.id
                  return (
                    <div
                      key={q.id}
                      className="border border-slate-100 dark:border-zinc-900 rounded-xl overflow-hidden bg-white dark:bg-zinc-950"
                    >
                      {/* Header toggle click row */}
                      <div
                        onClick={() => setExpandedQuestion(isExpanded ? null : q.id)}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-zinc-900/30 gap-4 transition-colors"
                      >
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">
                              Question #{idx + 1}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                              ({q.total_answers} responses)
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-100 truncate pr-4">{q.content}</h3>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          {/* Success rate bar */}
                          <div className="w-36 hidden sm:block">
                            <div className="flex items-center justify-between text-[11px] mb-1 font-medium text-slate-500">
                              <span>Success</span>
                              <span className="font-bold text-slate-700 dark:text-zinc-300">{q.correct_rate}%</span>
                            </div>
                            <Progress value={q.correct_rate} className="h-1.5 bg-rose-100 dark:bg-rose-950/20" colorClass="bg-emerald-500" />
                          </div>

                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                            {isExpanded ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      {/* Expand detail: Options list with tally breakdown */}
                      {isExpanded && (
                        <div className="bg-slate-50/50 dark:bg-zinc-900/10 border-t border-slate-100 dark:border-zinc-900 p-4 space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Response choice distribution:</h4>
                          <div className="space-y-2">
                            {q.choices.map((choice) => {
                              const selectionPercentage = q.total_answers > 0
                                ? Math.round((choice.count / q.total_answers) * 100)
                                : 0

                              return (
                                <div
                                  key={choice.id}
                                  className={`p-3 rounded-lg border flex items-center justify-between gap-4 ${choice.is_correct
                                      ? 'bg-emerald-50/40 border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-900/20'
                                      : 'bg-white border-slate-100 dark:bg-zinc-950 dark:border-zinc-900'
                                    }`}
                                >
                                  <div className="flex items-start gap-2 min-w-0">
                                    {choice.is_correct ? (
                                      <CheckCircle2Icon className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                                    ) : (
                                      <XCircleIcon className="h-4 w-4 text-slate-300 dark:text-zinc-700 shrink-0 mt-0.5" />
                                    )}
                                    <span className={`text-sm ${choice.is_correct
                                        ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                                        : 'text-slate-600 dark:text-zinc-300 font-medium'
                                      } truncate`}>
                                      {choice.content}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                                      {choice.count} vote{choice.count !== 1 ? 's' : ''}
                                    </span>
                                    <Badge variant="outline" className={`text-[10px] font-bold ${choice.is_correct
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                                        : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800'
                                      }`}>
                                      {selectionPercentage}%
                                    </Badge>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}

    </div>
  )
}
