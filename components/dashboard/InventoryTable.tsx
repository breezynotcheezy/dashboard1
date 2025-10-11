"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { RefreshCw, Download, Layers } from "lucide-react"
import api, { BACKEND_BASE_URL } from "@/lib/api"
import { toast } from "@/hooks/use-toast"

export default function InventoryTable() {
  const [assets, setAssets] = useState<any[]>([])
  const [assetsLoading, setAssetsLoading] = useState(false)
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([])
  const [assetTypeFilter, setAssetTypeFilter] = useState<string>('all')
  const [assetPqcFilter, setAssetPqcFilter] = useState<string>('all')

  const loadAssets = async () => {
    try {
      setAssetsLoading(true)
      const params: Record<string, string> = {}
      if (assetTypeFilter !== 'all') params.type = assetTypeFilter
      if (assetPqcFilter !== 'all') params.pqc_ready = assetPqcFilter
      const res = await api.getAssets(params)
      const items = (res?.data?.assets || []) as any[]
      setAssets(items)
    } catch (e: any) {
      toast({ title: 'Failed to load assets', description: e?.message || 'Backend unreachable', variant: 'destructive' as any })
    } finally {
      setAssetsLoading(false)
    }
  }

  useEffect(() => {
    loadAssets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assetTypeFilter, assetPqcFilter])

  const toggleSelectAsset = (id: string) => {
    setSelectedAssetIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const exportSelectedCBOM = async () => {
    if (!selectedAssetIds.length) return
    try {
      const result = await api.generateSBOM(selectedAssetIds, 'json') as any
      const url = result?.data?.downloadUrl ? `${BACKEND_BASE_URL}${result.data.downloadUrl}` : null
      toast({ title: 'CBOM generated', description: `${selectedAssetIds.length} assets included` })
      if (url) {
        try { window.open(url, '_blank', 'noopener,noreferrer') } catch {}
      }
    } catch (e: any) {
      toast({ title: 'CBOM generation failed', description: e?.message || 'Try again later', variant: 'destructive' as any })
    }
  }

  return (
    <Card className="bg-black/40 backdrop-blur-xl border-white/10 mt-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-white/90 flex items-center justify-between">
          <div className="flex items-center"><Layers className="h-5 w-5 mr-2 text-purple-300" /> Cryptographic Asset Inventory</div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={loadAssets} disabled={assetsLoading} aria-busy={assetsLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${assetsLoading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button size="sm" variant="dashboard" onClick={exportSelectedCBOM} disabled={!selectedAssetIds.length}>
              <Download className="h-4 w-4 mr-2" /> Export CBOM
            </Button>
          </div>
        </CardTitle>
        <CardDescription className="text-white/60">Searchable, filterable list of discovered crypto assets across TLS, code, keystores, and CI/CD.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <Select value={assetTypeFilter} onValueChange={setAssetTypeFilter}>
            <SelectTrigger className="w-full md:w-52 bg-white/5 border-white/10">
              <SelectValue placeholder="Asset Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="tls">TLS</SelectItem>
              <SelectItem value="repository">Code repository</SelectItem>
              <SelectItem value="keystore">Keystore</SelectItem>
              <SelectItem value="cicd">CI/CD</SelectItem>
            </SelectContent>
          </Select>
          <Select value={assetPqcFilter} onValueChange={setAssetPqcFilter}>
            <SelectTrigger className="w-full md:w-52 bg-white/5 border-white/10">
              <SelectValue placeholder="PQC readiness" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All PQC statuses</SelectItem>
              <SelectItem value="ready">Ready</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="not-ready">Not ready</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {assetsLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Endpoint/Name</TableHead>
                <TableHead>Algorithm</TableHead>
                <TableHead>PQC</TableHead>
                <TableHead className="hidden md:table-cell">Criticality</TableHead>
                <TableHead className="hidden md:table-cell">Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-white/60 py-6">No assets found for current filters.</TableCell>
                </TableRow>
              ) : (
                assets.map((a: any) => {
                  const id = a.id || a._id || `${a.type}-${a.endpoint || a.name}`
                  const pqc = a.pqcReady || a.pqc_ready || 'unknown'
                  const criticality = a.criticality || '—'
                  const location = a.location || a.provider || '—'
                  const endpoint = a.endpoint || a.name || a.repository || '—'
                  const algorithm = a.algorithm || a.alg || '—'
                  const selected = selectedAssetIds.includes(id)
                  return (
                    <TableRow key={id} className="hover:bg-white/5 transition-colors">
                      <TableCell>
                        <input aria-label="select asset" type="checkbox" className="accent-purple-400" checked={selected} onChange={() => toggleSelectAsset(id)} />
                      </TableCell>
                      <TableCell className="font-medium">{a.type || '—'}</TableCell>
                      <TableCell>{endpoint}</TableCell>
                      <TableCell className="font-mono text-white/80">{algorithm}</TableCell>
                      <TableCell>
                        <Badge className={
                          pqc === 'ready' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
                          pqc === 'hybrid' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                          pqc === 'not-ready' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-white/10 text-white/70 border-white/20'
                        }>
                          {String(pqc)}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{criticality}</TableCell>
                      <TableCell className="hidden md:table-cell">{location}</TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
            <TableCaption className="text-white/50">Select assets and click “Export CBOM” to generate a cryptographic bill of materials.</TableCaption>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
