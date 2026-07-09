"use client"

import * as React from "react"
import { ExamCalendarWidget } from "@/components/dashboard/ExamCalendarWidget"

export default function AdminCalendarPage() {
  return (
    <div className="space-y-8 max-w-[1600px] mx-auto p-4 md:p-6 animate-in fade-in duration-300 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-slate-100 dark:border-zinc-800 pb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
            Calendrier Global
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Supervisez l'intégralité des sessions d'examens programmées sur la plateforme.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-[600px]">
        <ExamCalendarWidget />
      </div>
    </div>
  )
}
