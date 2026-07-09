"use client"

import * as React from "react"
import { MessageSquareIcon, StarIcon, QuoteIcon } from "lucide-react"
import { apiFetch } from "@/lib/api"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface Feedback {
  id: number
  student_name: string
  exam_title: string
  rating: number
  comment: string
  created_at: string
  date_human: string
}

export default function TeacherFeedbacksPage() {
  const [feedbacks, setFeedbacks] = React.useState<Feedback[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    async function loadFeedbacks() {
      try {
        const response = await apiFetch('/teacher/feedbacks')
        setFeedbacks(response.feedbacks || [])
      } catch (err: any) {
        console.error("Error loading feedbacks:", err)
        setError("Failed to load feedbacks.")
      } finally {
        setLoading(false)
      }
    }
    loadFeedbacks()
  }, [])

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon 
            key={star} 
            className={`h-4 w-4 ${star <= rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300 dark:text-zinc-700'}`} 
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-4 md:p-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-slate-100 dark:border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
              <MessageSquareIcon className="h-6 w-6" />
            </div>
            Student Feedbacks
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-2 max-w-2xl">
            Review the ratings and comments submitted by your students regarding the exams you have created.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={`skeleton-${i}`} className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 shadow-sm">
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-5 w-3/4 bg-slate-200 dark:bg-zinc-800" />
                <Skeleton className="h-4 w-1/2 bg-slate-200 dark:bg-zinc-800" />
                <Skeleton className="h-24 w-full bg-slate-200 dark:bg-zinc-800 mt-4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-24 bg-red-50 dark:bg-red-500/10 rounded-2xl border border-red-100 dark:border-red-500/20">
          <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="text-center py-24 bg-slate-50 dark:bg-zinc-900/50 rounded-2xl border border-slate-100 dark:border-zinc-800">
          <MessageSquareIcon className="h-12 w-12 text-slate-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">No feedbacks yet</h3>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            When students submit feedback for your exams, they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {feedbacks.map((fb) => (
            <Card key={fb.id} className="bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow group">
              <CardContent className="p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4 gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-zinc-50 line-clamp-1" title={fb.exam_title}>
                      {fb.exam_title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-medium">
                      By <span className="text-slate-700 dark:text-zinc-300">{fb.student_name}</span> • {fb.date_human}
                    </p>
                  </div>
                  <div className="shrink-0 bg-slate-50 dark:bg-zinc-900 px-2 py-1.5 rounded-lg border border-slate-100 dark:border-zinc-800">
                    {renderStars(fb.rating)}
                  </div>
                </div>

                <div className="relative flex-1 mt-2">
                  <QuoteIcon className="absolute -top-1 -left-1 h-6 w-6 text-slate-100 dark:text-zinc-800/80 -z-10 transform -scale-x-100" />
                  <p className="text-sm text-slate-700 dark:text-zinc-300 relative z-10 leading-relaxed italic">
                    {fb.comment ? `"${fb.comment}"` : <span className="text-slate-400 dark:text-zinc-600">No written comment provided.</span>}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
