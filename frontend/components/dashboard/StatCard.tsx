import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  trend?: {
    value: number
    label: string
    isPositive: boolean
  }
}

export function StatCard({ title, value, icon: Icon, description, trend }: StatCardProps) {
  return (
    <Card className="hover:shadow-md transition-all duration-200 border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-semibold text-slate-600 dark:text-zinc-400">
          {title}
        </CardTitle>
        <div className="p-2 bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-lg">
          <Icon className="h-4 w-4 text-slate-700 dark:text-zinc-300" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-900 dark:text-zinc-50 tracking-tight">{value}</div>
        
        {/* Optional trend indicator for a more professional look */}
        {trend && (
          <div className="flex items-center gap-1 mt-2 text-xs">
            <span className={trend.isPositive ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-rose-600 dark:text-rose-400 font-semibold"}>
              {trend.isPositive ? "+" : "-"}{Math.abs(trend.value)}%
            </span>
            <span className="text-slate-500 dark:text-zinc-400">{trend.label}</span>
          </div>
        )}
        
        {description && !trend && (
          <p className="text-xs text-slate-500 dark:text-zinc-450 dark:text-zinc-400 mt-2 font-medium">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}