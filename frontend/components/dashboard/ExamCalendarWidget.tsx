"use client"

import * as React from "react"
import { Calendar as CalendarIcon, Clock, Link as LinkIcon, BookOpenIcon, TargetIcon, LayersIcon } from "lucide-react"
import { format, isSameDay, parseISO } from "date-fns"
import { enUS } from "date-fns/locale"

import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"

interface ExamEvent {
  id: number
  title: string
  subject: string
  department: string
  starts_at: string
  ends_at: string
  duration: number
  status: string
  level: string | null
}

export function ExamCalendarWidget() {
  const [exams, setExams] = React.useState<ExamEvent[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchExams() {
      try {
        const res = await apiFetch('/calendar/exams')
        setExams(res.data)
      } catch (err) {
        console.error("Failed to load calendar exams", err)
      } finally {
        setLoading(false)
      }
    }
    fetchExams()
  }, [])

  const generateGoogleCalendarUrl = (exam: ExamEvent) => {
    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE'

    const formatDateForGoogle = (dateStr: string) => {
      const d = new Date(dateStr)
      return d.toISOString().replace(/-|:|\.\d\d\d/g, "")
    }

    const text = encodeURIComponent(exam.title)
    const dates = `${formatDateForGoogle(exam.starts_at)}/${formatDateForGoogle(exam.ends_at)}`
    const details = encodeURIComponent(`Subject: ${exam.subject}\nDepartment: ${exam.department}\nLevel: ${exam.level || 'All'}`)

    return `${baseUrl}&text=${text}&dates=${dates}&details=${details}`
  }

  const calendarEvents = exams.map(exam => ({
    id: String(exam.id),
    title: exam.title,
    start: exam.starts_at,
    end: exam.ends_at,
    extendedProps: {
      ...exam
    }
  }))

  if (loading) {
    return (
      <Card className="h-full bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 shadow-sm">
        <CardHeader>
          <Skeleton className="h-6 w-32 bg-slate-200 dark:bg-zinc-800" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[500px] w-full bg-slate-200 dark:bg-zinc-800" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col overflow-hidden">
      <CardContent className="p-0 flex flex-col lg:flex-row h-[500px] min-h-[450px]">
        {/* LEFT SIDEBAR - EVENTS LIST */}
        <div className="w-full lg:w-64 shrink-0 border-r border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/20 p-5 flex flex-col">
          <div className="mb-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50 flex items-center gap-2 uppercase tracking-wider">
              <LayersIcon className="h-4 w-4 text-primary" />
              Available Exams
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Your scheduled assessments for this semester.
            </p>
          </div>

          <div className="space-y-3 overflow-y-auto pr-2 flex-1">
            {exams.length === 0 ? (
              <div className="text-xs text-slate-500 italic">No exams available.</div>
            ) : (
              exams.map(exam => {
                const isLive = new Date(exam.starts_at) <= new Date() && new Date(exam.ends_at) > new Date();
                
                return (
                  <div 
                    key={exam.id} 
                    className={`fc-event group cursor-pointer p-3 rounded-md border text-sm font-medium transition-all ${
                      isLive 
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm' 
                        : 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/50 hover:bg-blue-100 dark:hover:bg-blue-900/40'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <div className="font-bold truncate" title={exam.title}>{exam.title}</div>
                      {isLive && (
                        <span className="flex items-center">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300"></span>
                          </span>
                        </span>
                      )}
                    </div>
                    <div className={`text-[10px] flex items-center gap-1.5 ${isLive ? 'text-emerald-100' : 'text-blue-500/80 dark:text-blue-400/80'}`}>
                      <Clock className="h-3 w-3" />
                      {format(new Date(exam.starts_at), 'MMM d, HH:mm')}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* RIGHT MAIN AREA - FULLCALENDAR */}
        <div className="flex-1 p-5 lg:p-8 min-w-0 bg-white dark:bg-zinc-950 fullcalendar-wrapper">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            initialView="dayGridMonth"
            editable={false}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            events={calendarEvents}
            height="100%"
            eventContent={(eventInfo) => {
              const exam = eventInfo.event.extendedProps;
              const isLive = new Date(exam.starts_at) <= new Date() && new Date(exam.ends_at) > new Date();
              
              return (
                <div className={`w-full overflow-hidden text-xs px-1.5 py-0.5 rounded flex items-center gap-1 ${
                  isLive ? 'bg-emerald-500 text-white border border-emerald-600' : 'bg-blue-600 text-white border border-blue-700'
                }`}>
                  <b className="truncate">{eventInfo.timeText}</b>
                  <i className="truncate font-medium">{eventInfo.event.title}</i>
                </div>
              );
            }}
            eventClick={(info) => {
              const exam = info.event.extendedProps as ExamEvent;
              window.open(generateGoogleCalendarUrl(exam), '_blank', 'noopener,noreferrer');
            }}
          />
        </div>
      </CardContent>
    </Card>
  )
}
