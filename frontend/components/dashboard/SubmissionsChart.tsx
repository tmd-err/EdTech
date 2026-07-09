"use client"

import * as React from "react"
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts"

interface ChartDataPoint {
  date: string
  passed: number
  failed: number
}

interface SubmissionsChartProps {
  data: ChartDataPoint[]
}

export function SubmissionsChart({ data }: SubmissionsChartProps) {
  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPassed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e4e4e7" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#e4e4e7" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#52525b" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#52525b" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 12 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 12 }} dx={-10} />
          <Tooltip 
            cursor={false}
            contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5' }}
            itemStyle={{ color: '#e4e4e7' }}
          />
          <Area type="monotone" dataKey="passed" stroke="#f4f4f5" strokeWidth={2} fillOpacity={1} fill="url(#colorPassed)" />
          <Area type="monotone" dataKey="failed" stroke="#71717a" strokeWidth={2} fillOpacity={1} fill="url(#colorFailed)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}