"use client"

import * as React from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

interface GradeTrend {
  date: string
  score: number
  total_score: number
  subject: string
  exam: string
}

export function StudentGradeTrendsChart({ data }: { data: GradeTrend[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 dark:text-zinc-400 text-sm">
        Insufficient data.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={data}
        margin={{ top: 20, right: 30, left: -20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-zinc-800" opacity={0.5} />
        <XAxis 
          dataKey="date" 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: 'currentColor' }}
          className="text-slate-500 dark:text-zinc-400"
          dy={10}
        />
        <YAxis 
          domain={[0, 20]} 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: 'currentColor' }}
          className="text-slate-500 dark:text-zinc-400"
        />
        <Tooltip
          contentStyle={{ 
            backgroundColor: 'var(--card)', 
            borderColor: 'var(--border)',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)'
          }}
          itemStyle={{ color: 'var(--foreground)' }}
          labelStyle={{ color: 'var(--muted-foreground)', marginBottom: '4px' }}
          formatter={(value: any, name: any, props: any) => [
            `${value} / ${props.payload.total_score}`, 
            props.payload.subject
          ]}
          labelFormatter={(label, payload) => {
            if (payload && payload.length > 0) {
              return `${label} - ${payload[0].payload.exam}`
            }
            return label
          }}
        />
        <Line 
          type="monotone" 
          dataKey="score" 
          stroke="#BFA071" 
          strokeWidth={4}
          dot={{ r: 5, strokeWidth: 2, fill: 'var(--card)' }}
          activeDot={{ r: 8, strokeWidth: 0, fill: '#BFA071' }}
          name="Grade"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
