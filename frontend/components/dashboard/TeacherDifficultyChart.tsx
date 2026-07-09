"use client"

import * as React from "react"
import {
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from "recharts"

interface DifficultyData {
  exam: string
  average_score: number
  pass_rate: number
  fail_rate: number
  total_score: number
}

export function TeacherDifficultyChart({ data }: { data: DifficultyData[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 dark:text-zinc-400 text-sm">
        Insufficient data.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <ComposedChart
        data={data}
        margin={{ top: 20, right: 30, left: -20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-zinc-800" opacity={0.5} />
        
        {/* X Axis for Exam Titles */}
        <XAxis 
          dataKey="exam" 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-slate-500 dark:text-zinc-400"
          tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val}
          dy={10}
        />

        {/* Primary Y Axis for Percentages (0-100) */}
        <YAxis 
          yAxisId="left"
          domain={[0, 100]} 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-slate-500 dark:text-zinc-400"
          tickFormatter={(val) => `${val}%`}
        />

        {/* Secondary Y Axis for Average Score (0-20) */}
        <YAxis 
          yAxisId="right"
          orientation="right"
          domain={[0, 20]} 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: 'currentColor' }}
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
          labelStyle={{ color: 'var(--muted-foreground)', marginBottom: '4px', fontWeight: 'bold' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />

        {/* Stacked Bars for Pass / Fail Rates */}
        <Bar yAxisId="left" dataKey="pass_rate" stackId="a" fill="#10B981" name="% Passed" radius={[0, 0, 4, 4]} maxBarSize={40} />
        <Bar yAxisId="left" dataKey="fail_rate" stackId="a" fill="#EF4444" name="% Failed" radius={[4, 4, 0, 0]} maxBarSize={40} />
        
        {/* Line for Average Score */}
        <Line 
          yAxisId="right"
          type="monotone" 
          dataKey="average_score" 
          stroke="#BFA071" 
          strokeWidth={4}
          dot={{ r: 5, fill: 'var(--card)', strokeWidth: 2, stroke: '#BFA071' }}
          activeDot={{ r: 8, strokeWidth: 0, fill: '#BFA071' }}
          name="Average ( /20)"
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
