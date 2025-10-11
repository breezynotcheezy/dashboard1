"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tooltip as UiTooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { GitBranch, HelpCircle, ExternalLink } from "lucide-react"

type Props = {
  totalRepos: number
  connectedRepos: number
  onManageRepos?: () => void
}

export default function CoverageCard({ totalRepos, connectedRepos, onManageRepos }: Props) {
  const coverage = totalRepos ? Math.round((connectedRepos / totalRepos) * 100) : 0

  return (
    <Card className="bg-black/40 backdrop-blur-xl border-white/10">
      <CardHeader>
        <CardTitle className="text-white/90 flex items-center">
          <GitBranch className="h-5 w-5 mr-2 text-cyan-300" />
          Codebase Coverage
          <UiTooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="h-4 w-4 ml-2 text-white/50 hover:text-white/80 cursor-help" aria-label="About coverage" />
            </TooltipTrigger>
            <TooltipContent>
              Percentage of tracked repositories connected to QHaven integrations.
            </TooltipContent>
          </UiTooltip>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          {totalRepos === 0 ? (
            <div className="w-full text-center py-10 border border-dashed border-white/10 rounded-lg">
              <p className="text-white/70">No repositories detected yet.</p>
              <Button size="sm" variant="dashboard" className="mt-3" onClick={onManageRepos}>
                <GitBranch className="h-4 w-4 mr-2" /> Connect Repositories
              </Button>
            </div>
          ) : (
            <div className="relative h-48 w-48">
              <div className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(#22d3ee ${coverage * 3.6}deg, rgba(255,255,255,0.08) ${coverage * 3.6}deg)` }} />
              <div className="absolute inset-3 rounded-full bg-black/70 border border-white/10 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl font-bold text-cyan-300">{coverage}%</div>
                  <div className="text-white/60 text-xs mt-1">Connected</div>
                </div>
              </div>
            </div>
          )}
          <div className="text-white/70 text-sm mt-4">
            <span className="font-medium">{connectedRepos}</span> of <span className="font-medium">{totalRepos}</span> repositories connected
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm" variant="dashboard" onClick={onManageRepos}>
              <ExternalLink className="h-4 w-4 mr-2" /> Manage Repos
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
