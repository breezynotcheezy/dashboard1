"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip as UiTooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts"
import { BarChart3, HelpCircle } from "lucide-react"

export type AssetItem = { id: string; name: string; value: number; color: string; icon?: any }

type Props = {
  data: AssetItem[]
  isLoading?: boolean
  activeCategories: string[]
  onToggleCategory: (id: string) => void
  height?: number
}

export default function ChartCard({ data, isLoading, activeCategories, onToggleCategory, height = 300 }: Props) {
  const filtered = data.filter(d => activeCategories.includes(d.id))

  return (
    <Card className="lg:col-span-2 bg-black/40 backdrop-blur-xl border-white/10">
      <CardHeader>
        <CardTitle className="text-white/90 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-purple-300" />
          Live Asset Inventory
          <UiTooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="h-4 w-4 ml-2 text-white/50 hover:text-white/80 cursor-help" aria-label="About this chart" />
            </TooltipTrigger>
            <TooltipContent>
              Live asset counts from recent scans. Click categories below to toggle their visibility.
            </TooltipContent>
          </UiTooltip>
        </CardTitle>
        <CardDescription className="text-white/50">Auto-updating counts from recent scans</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-[300px] w-full rounded-md" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="h-[300px] w-full flex items-center justify-center text-white/60 text-sm border border-white/10 rounded-md">
            No categories selected. Use the toggles below to display data.
          </div>
        ) : (
          <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filtered} barCategoryGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.1)' }} labelStyle={{ color: '#fff' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {filtered.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={(entry as any).color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Interactive Legend / Filters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
          {data.map((d) => {
            const Icon = (d as any).icon
            const active = activeCategories.includes(d.id as string)
            return (
              <button
                type="button"
                key={d.id}
                onClick={() => onToggleCategory(d.id as string)}
                aria-pressed={active}
                className={`flex items-center justify-between p-3 rounded-lg border transition ${
                  active ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/10 opacity-60 hover:opacity-80'
                }`}
              >
                <div className="flex items-center gap-2 text-left">
                  <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: active ? 'rgba(255,255,255,0.08)' : 'transparent' }}>
                    {Icon && <Icon className="h-4 w-4" style={{ color: (d as any).color }} />}
                  </div>
                  <span className="text-white/80 text-sm">{d.name}</span>
                </div>
                <span className="text-white/90 font-semibold">{d.value}</span>
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
