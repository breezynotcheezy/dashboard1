"use client"

import { useState, useEffect, useRef } from "react"
import type React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Upload, Github, Shield, AlertTriangle, CheckCircle, Scan, Activity, TrendingUp, Clock, Search, Settings, Home, BarChart3, FileText, User, ChevronRight, Download, Key, Lock, Eye, RefreshCw, Plus, ArrowRight, Zap, Target, Database, Globe, Server, Play, Pause, RotateCcw, Bell, HelpCircle, GitBranch, Code, Cpu, Timer, TestTube, Workflow, CloudLightning, Users, Calendar, Layers, Bot, ExternalLink, X, Send, MessageCircle, Minimize2, Maximize2 } from 'lucide-react'
import { GitHubIntegration } from '@/components/GitHubIntegration'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts'
import { Tooltip as UiTooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/lib/api'
import { toast } from '@/hooks/use-toast'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { BACKEND_BASE_URL } from '@/lib/api'
import ChartCard from '@/components/dashboard/ChartCard'

export default function QHavenDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [deltaProgress, setDeltaProgress] = useState(0)
  const [isDeltaScanning, setIsDeltaScanning] = useState(false)
  const [pqcToggleEnabled, setPqcToggleEnabled] = useState(false)
  const [autopilotEnabled, setAutopilotEnabled] = useState(true)
  const [lastScanJobId, setLastScanJobId] = useState<string | null>(null)

  // Live asset inventory and code coverage
  const [liveAssetData, setLiveAssetData] = useState([
    { id: 'systems-total', name: 'Systems Scanned', value: 47, color: '#a78bfa', icon: Server },
    { id: 'systems-ready', name: 'Systems PQC-Ready', value: 12, color: '#22d3ee', icon: Shield },
    { id: 'systems-hybrid', name: 'Systems Hybrid-PQC', value: 18, color: '#93c5fd', icon: Workflow },
    { id: 'systems-legacy', name: 'Systems Legacy', value: 17, color: '#d8b4fe', icon: AlertTriangle },
    { id: 'findings-critical', name: 'Critical Crypto Findings', value: 8, color: '#f0abfc', icon: AlertTriangle },
  ])
  const [connectedRepos, setConnectedRepos] = useState(8)
  const [activeCategories, setActiveCategories] = useState<string[]>(['systems-total','systems-ready','systems-hybrid','systems-legacy','findings-critical'])
  const [isChartLoading, setIsChartLoading] = useState(true)
  const [isCoverageLoading, setIsCoverageLoading] = useState(false)
  const [assets, setAssets] = useState<any[]>([])
  const [assetsLoading, setAssetsLoading] = useState(false)
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([])
  const [assetTypeFilter, setAssetTypeFilter] = useState<string>('all')
  const [assetPqcFilter, setAssetPqcFilter] = useState<string>('all')
  // Onboarding & Scan Status
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false)
  const [scanJobStatus, setScanJobStatus] = useState<string | null>(null)
  
  // Chatbox state
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'autopilot',
      message: "Hello! I'm Autopilot AI. I have full context of your QHaven system - 47 crypto assets, 73% PQC readiness, and 731 days until CNSA 2.0. How can I help you today?",
      timestamp: new Date()
    }
  ])
  const [currentMessage, setCurrentMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  // Simulate continuous delta monitoring
  useEffect(() => {
    const deltaInterval = setInterval(() => {
      setIsDeltaScanning(true)
      setDeltaProgress(0)
      
      const progressInterval = setInterval(() => {
        setDeltaProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval)
            setIsDeltaScanning(false)
            return 100
          }
          return prev + 25
        })
      }, 500)
    }, 30000) // Every 30 seconds for demo

    return () => clearInterval(deltaInterval)
  }, [])

  // Simulate live updates for asset counts (demo)
  useEffect(() => {
    const interval = setInterval(() => {
      setIsChartLoading(true)
      setLiveAssetData(prev => {
        const next = prev.map(d => ({
          ...d,
          value: Math.max(0, Math.round(d.value + (Math.random() * 6 - 3)))
        }))
        const repoItem = next.find(d => d.id === 'repos')
        setConnectedRepos(prevConn => Math.min(prevConn, repoItem ? repoItem.value : prevConn))
        return next
      })
      setTimeout(() => setIsChartLoading(false), 300)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  // Initial chart skeleton
  useEffect(() => {
    const t = setTimeout(() => setIsChartLoading(false), 800)
    return () => clearTimeout(t)
  }, [])

  // On first visit, show onboarding once
  useEffect(() => {
    try {
      const key = 'qhaven_onboarded'
      if (typeof window !== 'undefined' && !localStorage.getItem(key)) {
        setIsOnboardingOpen(true)
        localStorage.setItem(key, '1')
      }
    } catch {}
  }, [])

  // Load coverage from backend
  const loadCoverage = async () => {
    try {
      setIsCoverageLoading(true)
      const res = await api.getCoverage()
      const categories = res?.data?.categories || {}
      const code = res?.data?.code || {}
      setLiveAssetData(prev => prev.map(d => {
        const catVal = typeof (categories as any)[d.id] === 'number' ? (categories as any)[d.id] : d.value
        // If backend reports total repos, reflect it in the repos bar
        if (d.id === 'repos' && typeof (code as any).totalRepos === 'number') {
          return { ...d, value: (code as any).totalRepos }
        }
        return { ...d, value: catVal }
      }))
      if (typeof code.connectedRepos === 'number') setConnectedRepos(code.connectedRepos)
      // Optionally adjust repos total via liveAssetData update below
      setIsChartLoading(false)
      toast({ title: 'Coverage updated', description: 'Fetched latest discovery coverage.' })
    } catch (e: any) {
      toast({ title: 'Coverage update failed', description: e?.message || 'Unable to reach backend', variant: 'destructive' as any })
    } finally {
      setIsCoverageLoading(false)
    }
  }

  useEffect(() => {
    loadCoverage()
  }, [])

  // Poll scan job status when a job is active
  useEffect(() => {
    if (!lastScanJobId) return
    let cancelled = false
    const poll = async () => {
      try {
        const res = await api.getScanStatus(lastScanJobId)
        if (cancelled) return
        const status = res?.data?.status || res?.status || res?.data || 'running'
        setScanJobStatus(String(status))
        if (String(status).toLowerCase() === 'completed' || String(status).toLowerCase() === 'failed') {
          // Refresh coverage shortly after completion
          setTimeout(() => { loadCoverage().catch(() => undefined) }, 2000)
          return // stop polling; effect cleanup will run
        }
        setTimeout(poll, 3000)
      } catch {
        setTimeout(poll, 5000)
      }
    }
    poll()
    return () => { cancelled = true }
  }, [lastScanJobId])

  // Asset inventory load
  const loadAssets = async () => {
    try {
      setAssetsLoading(true)
      const params: Record<string, string> = {}
      if (assetTypeFilter !== 'all') params.type = assetTypeFilter
      if (assetPqcFilter !== 'all') params.pqc_ready = assetPqcFilter
      const res = await api.getAssets(params)
      const items = (res?.data?.assets || []) as any[]
      setAssets(items)
      if (!items.length) {
        // soft hint only
        // no toast to avoid noise on every filter change
      }
    } catch (e: any) {
      toast({ title: 'Failed to load assets', description: e?.message || 'Backend unreachable', variant: 'destructive' as any })
    } finally {
      setAssetsLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'discovery') {
      loadAssets()
    }
  }, [activeTab, assetTypeFilter, assetPqcFilter])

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

  // Keyboard shortcuts: Shift+D (Discovery), Shift+G (GitHub)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.shiftKey) return
      if (e.key === 'D' || e.key === 'd') {
        e.preventDefault()
        startCryptoDiscovery()
        setNotificationMessage('Starting discovery (Shift+D)')
        setShowNotification(true)
        setTimeout(() => setShowNotification(false), 2000)
      } else if (e.key === 'G' || e.key === 'g') {
        e.preventDefault()
        setActiveTab('github')
        setNotificationMessage('Opening GitHub integrations (Shift+G)')
        setShowNotification(true)
        setTimeout(() => setShowNotification(false), 2000)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const generateAutopilotResponse = (userMessage: string) => {
    const lowerMessage = userMessage.toLowerCase()
    
    // Context-aware responses based on system state
    if (lowerMessage.includes('crypto') || lowerMessage.includes('asset')) {
      return "I can see we have 47 crypto assets discovered across your infrastructure. 12 are PQC-ready, 18 are hybrid, and 17 need migration. The critical ones include your TLS certificate at api.qhaven.com:443 (RSA-2048) which expires Dec 15, 2024. Would you like me to prioritize the migration plan or run a new discovery scan?"
    }
    
    if (lowerMessage.includes('pqc') || lowerMessage.includes('quantum')) {
      return "Your PQC readiness is at 73% weighted score. We have PQC hybrid enabled on some endpoints, and I can toggle it for Cloudflare/Akamai/F5 edge locations. The NSA CNSA 2.0 deadline is in 731 days (Jan 1, 2027). Should I generate a migration timeline or run a blast radius simulation?"
    }
    
    if (lowerMessage.includes('scan') || lowerMessage.includes('discover')) {
      return "I can initiate comprehensive crypto discovery across TLS endpoints, cert stores, keystores, code repositories, and CI/CD pipelines. Our last delta scan was 2 minutes ago with 94.2% coverage (above our 90% SLO). Want me to start a full discovery or just delta monitoring?"
    }
    
    if (lowerMessage.includes('compliance') || lowerMessage.includes('report')) {
      return "I can generate several compliance reports: OMB M-23-02 (PDF), CISA-ACDI inventory (CSV), Crypto-SBOM+ (JSON), NSA CNSA 2.0 timeline (PDF), Proof-Pack logs (JSON), and Executive dashboards (PDF). All are RFC 3161 timestamped. Which report do you need?"
    }
    
    if (lowerMessage.includes('critical') || lowerMessage.includes('urgent')) {
      return "We have 3 critical issues requiring immediate attention: 1) api.qhaven.com TLS cert (RSA-2048, expires Dec 15), 2) prod-db-cluster encryption key rotation needed, 3) GitHub Actions code signing cert approaching renewal. I can auto-generate PRs or create tickets. What's your preference?"
    }
    
    if (lowerMessage.includes('autopilot') || lowerMessage.includes('automation')) {
      return "Autopilot remediation is currently enabled. This month I've generated 23 PRs (94% success rate), created 12 tickets, and deployed 8 config updates. I can auto-remediate cert renewals, update TLS configs, and create migration PRs. Need me to adjust any automation settings?"
    }
    
    if (lowerMessage.includes('timeline') || lowerMessage.includes('cnsa')) {
      return "NSA CNSA 2.0 compliance timeline: 731 days remaining until Jan 1, 2027. We've migrated 23 of 47 systems (49%). Next milestone is Q2 2024 critical PKI migration. Current compliance score is 67%. I can export a detailed PKI rotation plan - shall I generate it?"
    }
    
    if (lowerMessage.includes('test') || lowerMessage.includes('simulation')) {
      return "I can run digital-twin blast radius simulations for ML-KEM rollouts with 94% client compatibility. Our handshake test harness validates PQC-hybrid compatibility across modern browsers (94% compatible, 6% fallback, +12ms average latency). Ready to simulate a deployment?"
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      return "I have full context of your QHaven system and can help with: 🔍 Crypto discovery & scanning, 🛡️ PQC readiness assessment, 📊 Compliance reporting, 🤖 Automated remediation, ⏰ CNSA 2.0 timeline tracking, 🧪 Blast radius testing, 📈 Coverage SLO monitoring. What would you like to explore?"
    }
    
    // Default contextual response
    return "I'm monitoring your entire QHaven infrastructure in real-time. With 47 crypto assets, 73% PQC readiness, and 731 days until CNSA 2.0, I can help with discovery, compliance, automation, or testing. What specific area would you like to focus on?"
  }

  const sendMessage = async () => {
    if (!currentMessage.trim()) return

    const userMessage = {
      id: chatMessages.length + 1,
      sender: 'user',
      message: currentMessage,
      timestamp: new Date()
    }

    setChatMessages(prev => [...prev, userMessage])
    setCurrentMessage('')
    setIsTyping(true)

    // Simulate AI thinking time
    setTimeout(() => {
      const autopilotResponse = {
        id: chatMessages.length + 2,
        sender: 'autopilot',
        message: generateAutopilotResponse(currentMessage),
        timestamp: new Date()
      }
      
      setChatMessages(prev => [...prev, autopilotResponse])
      setIsTyping(false)
    }, 1500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const startCryptoDiscovery = () => {
    // Fire-and-forget API call; keep local progress simulation for UX
    ;(async () => {
      try {
        const resp = await api.startDiscoveryScan([
          { type: 'tls', value: 'auto' },
          { type: 'repository', value: 'auto' },
          { type: 'keystore', value: 'auto' },
          { type: 'cicd', value: 'auto' },
        ])
        if ((resp as any)?.data?.scanJobId) {
          setLastScanJobId((resp as any).data.scanJobId)
          toast({ title: 'Discovery started', description: `Job ${(resp as any).data.scanJobId} • ${(resp as any).data.status}` })
          // Schedule a refresh of coverage a bit later
          setTimeout(() => { loadCoverage().catch(() => undefined) }, 8000)
        } else {
          toast({ title: 'Discovery triggered', description: resp?.message || 'Scanning infrastructure' })
        }
      } catch (e: any) {
        toast({ title: 'Failed to start discovery', description: e?.message || 'Check backend connectivity', variant: 'destructive' as any })
      }
    })()
    setIsScanning(true)
    setScanProgress(0)
    setNotificationMessage('Comprehensive crypto discovery initiated across all endpoints...')
    setShowNotification(true)
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsScanning(false)
          setNotificationMessage('Discovery complete! Found 47 crypto assets across TLS, keystores, code & CI/CD.')
          setTimeout(() => setShowNotification(false), 5000)
          return 100
        }
        return prev + 8
      })
    }, 400)
  }

  const exportReport = (type: string) => {
    let message = ''
    switch (type) {
      case 'omb-pdf':
        message = 'OMB M-23-02 compliance report exported with migration timeline'
        break
      case 'cisa-csv':
        message = 'CISA-ACDI machine-readable inventory exported for CDM dashboard'
        break
      case 'crypto-sbom':
        message = 'Crypto-SBOM+ generated with dependency mapping'
        break
      case 'nsa-timeline':
        message = 'NSA CNSA 2.0 timeline tracker exported with PKI rotation plan'
        break
      default:
        message = `${type} exported successfully`
    }
    
    setNotificationMessage(message)
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 4000)
  }

  const togglePQCHybrid = () => {
    setPqcToggleEnabled(!pqcToggleEnabled)
    setNotificationMessage(
      pqcToggleEnabled 
        ? 'PQC Hybrid disabled on edge/CDN endpoints' 
        : 'PQC Hybrid enabled on Cloudflare/Akamai endpoints'
    )
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  const runBlastRadiusSimulation = () => {
    setNotificationMessage('Digital-twin blast-radius simulation started for ML-KEM rollout')
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 4000)
  }

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: Home },
    { id: 'discovery', label: 'Discovery', icon: Key },
    { id: 'readiness', label: 'PQC Ready', icon: Shield },
    { id: 'monitoring', label: 'Monitor', icon: Eye },
    { id: 'automation', label: 'Autopilot', icon: Bot },
    { id: 'compliance', label: 'Reports', icon: FileText },
    { id: 'simulation', label: 'Testing', icon: TestTube },
    { id: 'github', label: 'GitHub', icon: Github },
  ]

  // Enhanced data with all functionalities
  const cryptoAssets = [
    { 
      id: 1, 
      type: "TLS Certificate", 
      endpoint: "api.qhaven.com:443", 
      algorithm: "RSA-2048", 
      pqcReady: "not-ready", 
      criticality: "critical", 
      expires: "2024-12-15", 
      location: "Cloudflare Edge",
      discoveryMethod: "TLS Handshake",
      hybridEnabled: false,
      nsaCompliant: false,
      sbomGenerated: true
    },
    { 
      id: 2, 
      type: "Code Signing Certificate", 
      endpoint: "qhaven/frontend", 
      algorithm: "ECDSA-P256", 
      pqcReady: "hybrid", 
      criticality: "high", 
      expires: "2025-03-20", 
      location: "GitHub Actions",
      discoveryMethod: "CI/CD Analysis",
      hybridEnabled: true,
      nsaCompliant: true,
      sbomGenerated: true
    },
    { 
      id: 3, 
      type: "Database Encryption Key", 
      endpoint: "prod-db-cluster", 
      algorithm: "AES-256-GCM", 
      pqcReady: "ready", 
      criticality: "critical", 
      expires: "N/A", 
      location: "AWS RDS KMS",
      discoveryMethod: "Database Inspection",
      hybridEnabled: false,
      nsaCompliant: true,
      sbomGenerated: true
    }
  ]

  const nsaTimeline = {
    daysUntilCNSA: 731, // Days until Jan 1, 2027
    migratedSystems: 23,
    totalSystems: 47,
    nextMilestone: "Q2 2024: Critical PKI Migration",
    complianceScore: 67
  }

  const coverageSLOs = {
    current: 94.2,
    target: 90,
    trend: "+2.3% this quarter",
    lastDelta: "2m ago",
    frequency: "Every 15 minutes"
  }

  const renderDashboard = () => {
    const totalSystems = liveAssetData.find(d => d.id === 'systems-total')?.value ?? 0
    const systemsReady = liveAssetData.find(d => d.id === 'systems-ready')?.value ?? 0
    const systemsHybrid = liveAssetData.find(d => d.id === 'systems-hybrid')?.value ?? 0
    const systemsLegacy = liveAssetData.find(d => d.id === 'systems-legacy')?.value ?? 0
    const readiness = totalSystems ? Math.round(((systemsReady + systemsHybrid) / totalSystems) * 100) : 0
    
    const gradients: Record<string, { top: string; bottom: string }> = {
      'systems-total': { top: '#a78bfa', bottom: '#22d3ee' },
      'systems-ready': { top: '#a78bfa', bottom: '#22d3ee' },
      'systems-hybrid': { top: '#a78bfa', bottom: '#22d3ee' },
      'systems-legacy': { top: '#a78bfa', bottom: '#22d3ee' },
      'findings-critical': { top: '#a78bfa', bottom: '#22d3ee' },
    }
    
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300 drop-shadow-sm">
            dashboard
          </h1>
          <p className="sr-only">Primary dashboard overview</p>
          </div>
          <div className="hidden md:flex gap-2">
            <Button variant="dashboard" onClick={startCryptoDiscovery}>
              <Scan className="h-4 w-4 mr-2" /> Start Discovery
            </Button>
            <Button variant="outline" onClick={() => setActiveTab('github')}>
              <GitBranch className="h-4 w-4 mr-2" /> Connect Repositories
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Asset Chart */}
          <Card className="lg:col-span-2 bg-black/40 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-white/90 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-purple-300" />
                Cryptographic Asset Discovery Status
              </CardTitle>
              <CardDescription className="text-white/50">
                Real-time count of discovered crypto assets by category • Last updated: {new Date().toLocaleTimeString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={liveAssetData} barCategoryGap={8}>
                    <defs>
                      {liveAssetData.map((d) => (
                        <linearGradient
                          key={`grad-${(d as any).id}`}
                          id={`grad-${(d as any).id}`}
                          x1="0" y1="0" x2="0" y2="1"
                        >
                          <stop offset="0%" stopColor={gradients[(d as any).id].top} stopOpacity={0.85} />
                          <stop offset="100%" stopColor={gradients[(d as any).id].bottom} stopOpacity={0.7} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff' }}
                      formatter={(value, name) => {
                        const descriptions = {
                          'Systems Scanned': `${value} total systems scanned across the organization`,
                          'Systems PQC-Ready': `${value} systems fully migrated to PQC algorithms`,
                          'Systems Hybrid-PQC': `${value} systems using hybrid PQC + classical crypto`,
                          'Systems Legacy': `${value} systems still on pre-quantum algorithms`,
                          'Critical Crypto Findings': `${value} high-risk crypto findings (expiring certs, weak keys, misconfigs)`
                        } as Record<string, string>;
                        return [value, descriptions[name as string] || name];
                      }}
                    />
                    <Bar
                      dataKey="value"
                      radius={[6, 6, 0, 0]}
                      stroke="rgba(255,255,255,0.06)"
                      strokeLinejoin="round"
                    >
                      {liveAssetData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={`url(#grad-${(entry as any).id})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Legend / Stats */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
                {liveAssetData.map((d) => {
                  const Icon = (d as any).icon
                  return (
                    <div key={d.id} className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-white/5">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3.5 w-3.5 rounded-sm border border-white/10"
                          style={{
                            backgroundImage: `linear-gradient(to bottom, ${gradients[(d as any).id].top}, ${gradients[(d as any).id].bottom})`,
                          }}
                        />
                        <span className="text-white/80 text-sm font-medium">{d.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-white/90 font-semibold text-lg">{d.value}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Readiness Gauge */}
          <Card className="bg-black/40 backdrop-blur-xl border-white/10">
            <CardHeader>
              <CardTitle className="text-white/90 flex items-center">
                <Shield className="h-5 w-5 mr-2 text-purple-300" />
                PQC Readiness
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                <div className="relative h-48 w-48">
                  <div className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(#a78bfa ${readiness * 3.6}deg, rgba(255,255,255,0.08) ${readiness * 3.6}deg)` }} />
                  <div className="absolute inset-3 rounded-full bg-black/70 border border-white/10 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-purple-300">{readiness}%</div>
                      <div className="text-white/60 text-xs mt-1">Ready + Hybrid</div>
                    </div>
                  </div>
                </div>
                <div className="text-white/70 text-sm mt-4">
                  <span className="font-medium">{systemsReady + systemsHybrid}</span> of <span className="font-medium">{totalSystems}</span> systems ready or hybrid
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="dashboard" onClick={() => setActiveTab('readiness')}>
                    <ExternalLink className="h-4 w-4 mr-2" /> Improve Readiness
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setActiveTab('compliance')}>
                    <FileText className="h-4 w-4 mr-2" /> View Reports
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mobile CTAs */}
        <div className="md:hidden flex gap-2">
          <Button className="flex-1" variant="dashboard" onClick={startCryptoDiscovery}>
            <Scan className="h-4 w-4 mr-2" /> Start Discovery
          </Button>
          <Button className="flex-1" variant="outline" onClick={() => setActiveTab('github')}>
            <GitBranch className="h-4 w-4 mr-2" /> Connect Repos
          </Button>
        </div>
      </div>
    )
  }

  const renderDiscovery = () => (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 mb-2">Automated Cryptographic Discovery</h2>
        <p className="text-white/60">Comprehensive inventory across TLS endpoints, cert stores, keystores, code & CI/CD</p>
      </div>

      <div className="flex justify-center mb-8">
        <Button 
          onClick={startCryptoDiscovery} 
          disabled={isScanning}
          size="lg"
          variant="dashboard"
          className="px-8 py-4 text-lg"
        >
          <Scan className="h-5 w-5 mr-3" />
          {isScanning ? 'Discovering Assets...' : 'Start Full Discovery'}
        </Button>
      </div>

      {isScanning && (
        <Card className="bg-black/40 backdrop-blur-xl border-purple-500/20 mb-6">
          <CardContent className="p-6">
            <div className="text-center mb-4">
              <div className="text-lg font-medium text-white/90 mb-2">Scanning infrastructure...</div>
              <div className="text-white/60 text-sm">TLS endpoints, certificate stores, keystores, code repositories, CI/CD pipelines</div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-white/70">Discovery Progress</span>
                <span className="text-purple-300">{scanProgress}%</span>
              </div>
              <Progress value={scanProgress} className="bg-white/10 h-3" />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cryptoAssets.map((asset) => (
          <Card key={asset.id} className="bg-black/40 backdrop-blur-xl border-white/10 hover:border-white/20 transition-all">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-purple-500/10">
                    {asset.type.includes('TLS') && <Globe className="h-4 w-4 text-purple-400/80" />}
                    {asset.type.includes('Database') && <Database className="h-4 w-4 text-purple-400/80" />}
                    {asset.type.includes('Code') && <Code className="h-4 w-4 text-purple-400/80" />}
                  </div>
                  <div>
                    <h3 className="text-white/90 font-medium text-sm">{asset.type}</h3>
                    <p className="text-white/50 text-xs">{asset.endpoint}</p>
                  </div>
                </div>
                <Badge variant="outline" className={
                  asset.pqcReady === 'ready' ? 'bg-green-500/10 text-green-400/90 border-green-500/30' :
                  asset.pqcReady === 'hybrid' ? 'bg-yellow-500/10 text-yellow-400/90 border-yellow-500/30' :
                  'bg-red-500/10 text-red-400/90 border-red-500/30'
                }>
                  {asset.pqcReady}
                </Badge>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-white/40">Algorithm</span>
                  <span className="text-white/80 font-mono">{asset.algorithm}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Location</span>
                  <span className="text-white/80">{asset.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Discovery</span>
                  <span className="text-white/80">{asset.discoveryMethod}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/40">Crypto-SBOM</span>
                  {asset.sbomGenerated ? (
                    <CheckCircle className="h-3 w-3 text-green-400" />
                  ) : (
                    <X className="h-3 w-3 text-red-400" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* GitHub/GitLab Integration */}
      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 flex items-center">
            <GitBranch className="h-5 w-5 mr-2 text-purple-400/70" />
            Developer Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
              <div className="flex items-center space-x-3 mb-3">
                <Github className="h-6 w-6 text-white/70" />
                <div>
                  <h3 className="text-white/90 font-medium">GitHub Action</h3>
                  <p className="text-white/50 text-sm">Crypto discovery in CI/CD pipelines</p>
                </div>
              </div>
              <Button size="sm" variant="purple">
  <ExternalLink className="h-4 w-4 mr-2" />
  Install Action
</Button>
            </div>
            <div className="p-4 rounded-lg bg-orange-500/5 border border-orange-500/20">
              <div className="flex items-center space-x-3 mb-3">
                <GitBranch className="h-6 w-6 text-white/70" />
                <div>
                  <h3 className="text-white/90 font-medium">GitLab Integration</h3>
                  <p className="text-white/50 text-sm">Code-level crypto scanning</p>
                </div>
              </div>
              <Button size="sm" variant="orange">
  <ExternalLink className="h-4 w-4 mr-2" />
  Configure
</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderCompliance = () => (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 mb-2">Regulatory Compliance & Reports</h2>
        <p className="text-white/60">Exportable, regulator-ready documentation for audits and compliance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { 
            title: 'OMB M-23-02 Report', 
            description: 'Federal compliance with migration timeline', 
            format: 'PDF',
            color: 'blue',
            action: () => exportReport('omb-pdf'),
            icon: FileText
          },
          { 
            title: 'CISA-ACDI Inventory', 
            description: 'Machine-readable for CDM dashboards', 
            format: 'CSV',
            color: 'green',
            action: () => exportReport('cisa-csv'),
            icon: Database
          },
          { 
            title: 'Crypto-SBOM+', 
            description: 'Enhanced SBOM with dependencies', 
            format: 'JSON',
            color: 'purple',
            action: () => exportReport('crypto-sbom'),
            icon: Layers
          },
          { 
            title: 'NSA CNSA 2.0 Timeline', 
            description: 'PKI rotation planner & countdown', 
            format: 'PDF',
            color: 'blue',
            action: () => exportReport('nsa-timeline'),
            icon: Timer
          },
          { 
            title: 'Proof-Pack Log', 
            description: 'RFC 3161 timestamped evidence', 
            format: 'JSON',
            color: 'orange',
            action: () => exportReport('proof-pack'),
            icon: Shield
          },
          { 
            title: 'Executive Dashboard', 
            description: 'Board-ready trend analysis', 
            format: 'PDF',
            color: 'pink',
            action: () => exportReport('executive'),
            icon: TrendingUp
          }
        ].map((report, index) => {
          const Icon = report.icon
          return (
            <Card key={index} className="bg-black/40 backdrop-blur-xl border-white/10 hover:border-white/20 transition-all cursor-pointer group" onClick={report.action}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-${report.color}-500/10 group-hover:bg-${report.color}-500/20 transition-colors`}>
                    <Icon className={`h-6 w-6 text-${report.color}-400`} />
                  </div>
                  <Download className="h-5 w-5 text-white/30 group-hover:text-white/60 transition-colors" />
                </div>
                <h3 className="text-white/90 font-medium mb-2">{report.title}</h3>
                <p className="text-white/60 text-sm mb-3">{report.description}</p>
                <Badge className={`bg-${report.color}-500/10 text-${report.color}-400 border-${report.color}-500/30`}>
                  {report.format}
                </Badge>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Transparency Log */}
      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 flex items-center">
            <Shield className="h-5 w-5 mr-2 text-orange-400/70" />
            Proof-Pack Transparency Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <div>
                <span className="text-white/90 font-medium text-sm">Inventory Snapshot</span>
                <p className="text-white/50 text-xs">RFC 3161 timestamped at 2024-01-15 14:30:22 UTC</p>
              </div>
              <Badge className="bg-green-500/10 text-green-400 border-green-500/30">Verified</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
              <div>
                <span className="text-white/90 font-medium text-sm">Migration Evidence</span>
                <p className="text-white/50 text-xs">Cryptographic proof of PQC deployment</p>
              </div>
              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30">Signed</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderSimulation = () => (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 mb-2">PQC Testing & Simulation</h2>
        <p className="text-white/60">Digital-twin testing and client compatibility validation</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 hover:border-green-500/40 transition-all cursor-pointer group" onClick={runBlastRadiusSimulation}>
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-lg bg-green-500/20 group-hover:bg-green-500/30 transition-colors">
                <TestTube className="h-8 w-8 text-green-300" />
              </div>
              <ArrowRight className="h-6 w-6 text-white/40 group-hover:text-white/70 transition-colors" />
            </div>
            <h3 className="text-xl font-bold text-white/90 mb-2">Blast Radius Simulator</h3>
            <p className="text-white/60">
              Test ML-KEM rollouts before production deployment
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 hover:border-blue-500/40 transition-all cursor-pointer group">
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-lg bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
                <Workflow className="h-8 w-8 text-blue-300" />
              </div>
              <ArrowRight className="h-6 w-6 text-white/40 group-hover:text-white/70 transition-colors" />
            </div>
            <h3 className="text-xl font-bold text-white/90 mb-2">Handshake Test Harness</h3>
            <p className="text-white/60">
              Validate client compatibility with PQC-hybrid
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Test Results */}
      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 flex items-center">
            <Cpu className="h-5 w-5 mr-2 text-purple-400/70" />
            Client Compatibility Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 rounded-lg bg-green-500/5 border border-green-500/20">
              <div className="text-2xl font-bold text-green-400 mb-2">94%</div>
              <div className="text-white/70 font-medium mb-1">Compatible</div>
              <div className="text-white/50 text-sm">Modern browsers</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
              <div className="text-2xl font-bold text-yellow-400 mb-2">6%</div>
              <div className="text-white/70 font-medium mb-1">Fallback</div>
              <div className="text-white/50 text-sm">Legacy clients</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
              <div className="text-2xl font-bold text-blue-400 mb-2">+12ms</div>
              <div className="text-white/70 font-medium mb-1">Latency</div>
              <div className="text-white/50 text-sm">Average overhead</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderReadiness = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 mb-2">PQC Readiness & Risk Scoring</h2>
        <p className="text-white/60">Business-criticality weighted assessment with executive KPIs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 text-center">
          <CardContent className="p-8">
            <div className="text-4xl font-bold text-green-400 mb-2">12</div>
            <div className="text-white/90 font-medium mb-1">Ready</div>
            <div className="text-white/50 text-sm">Fully PQC compliant</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20 text-center">
          <CardContent className="p-8">
            <div className="text-4xl font-bold text-yellow-400 mb-2">18</div>
            <div className="text-white/90 font-medium mb-1">Hybrid</div>
            <div className="text-white/50 text-sm">Partial implementation</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/20 text-center">
          <CardContent className="p-8">
            <div className="text-4xl font-bold text-red-400 mb-2">17</div>
            <div className="text-white/90 font-medium mb-1">Not Ready</div>
            <div className="text-white/50 text-sm">Requires migration</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90">Business-Weighted PQC Readiness</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-3">
                <span className="text-white/80 font-medium">Overall Readiness Score</span>
                <span className="text-white/90 font-bold text-xl">73%</span>
              </div>
              <Progress value={73} className="bg-white/10 h-4" />
              <p className="text-white/50 text-sm mt-2">Weighted by business criticality: Critical (3x), High (2x), Medium (1.5x)</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-white/80 font-medium mb-3">Risk Prioritization</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Critical systems</span>
                    <span className="text-red-400/90 font-medium">3 not ready</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">High priority</span>
                    <span className="text-yellow-400/90 font-medium">8 hybrid</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Medium priority</span>
                    <span className="text-green-400/90 font-medium">12 ready</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-white/80 font-medium mb-3">Migration Timeline</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Q1 2024 target:</span>
                    <span className="text-green-400/90 font-medium">On track</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Q2 2024 target:</span>
                    <span className="text-yellow-400/90 font-medium">At risk</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Full migration:</span>
                    <span className="text-white/80">Q4 2024</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderMonitoring = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 mb-2">Continuous Security Monitoring</h2>
        <p className="text-white/60">Real-time delta scans with coverage SLOs and policy enforcement</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-black/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-white/90 flex items-center">
              <Eye className="h-5 w-5 mr-2 text-purple-400" />
              Coverage SLOs
              {isDeltaScanning && (
                <Badge className="ml-2 bg-purple-500/10 text-purple-400/90 border-purple-500/30">
                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  Live
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <span className="text-white/80">Current Coverage</span>
              <div className="text-right">
                <div className="text-green-400/90 font-bold">{coverageSLOs.current}%</div>
                <div className="text-green-400/60 text-xs">Target: {coverageSLOs.target}%</div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-purple-500/5 border border-purple-500/20">
              <span className="text-white/80">Delta Frequency</span>
              <Badge className="bg-purple-500/10 text-purple-400/90 border-purple-500/30">
                {coverageSLOs.frequency}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
              <span className="text-white/80">Trend</span>
              <span className="text-blue-400/90 font-medium">{coverageSLOs.trend}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-white/90 flex items-center">
              <Workflow className="h-5 w-5 mr-2 text-green-400" />
              Policy-as-Code
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/90 font-medium text-sm">CI/CD Guardrails</span>
                <Badge className="bg-green-500/10 text-green-400 border-green-500/30 text-xs">Active</Badge>
              </div>
              <p className="text-white/60 text-xs">Rego/YAML policies enforced</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/90 font-medium text-sm">IaC Validation</span>
                <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30 text-xs">Enabled</Badge>
              </div>
              <p className="text-white/60 text-xs">Terraform/CloudFormation checks</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/90 font-medium text-sm">Compliance Rules</span>
                <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/30 text-xs">12 Active</Badge>
              </div>
              <p className="text-white/60 text-xs">NIST & CISA requirements</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Flexible Runner Configuration */}
      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 flex items-center">
            <Server className="h-5 w-5 mr-2 text-blue-400/70" />
            Flexible Runner Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span className="text-white/90 font-medium text-sm">Egress-Only Mode</span>
              </div>
              <p className="text-white/60 text-xs">No inbound agents required</p>
            </div>
            <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
              <div className="flex items-center space-x-2 mb-2">
                <Timer className="h-4 w-4 text-blue-400" />
                <span className="text-white/90 font-medium text-sm">Short-Lived Tokens</span>
              </div>
              <p className="text-white/60 text-xs">Temporary access credentials</p>
            </div>
            <div className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="h-4 w-4 text-purple-400" />
                <span className="text-white/90 font-medium text-sm">Offline Mode</span>
              </div>
              <p className="text-white/60 text-xs">Air-gapped assessments</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderAutomation = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white/90 mb-2">Autopilot Remediation</h2>
        <p className="text-white/60">One-click tickets, PRs, and configuration updates</p>
      </div>

      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 flex items-center">
            <Bot className="h-5 w-5 mr-2 text-green-400/70" />
            Automated Remediation Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                <span className="text-white/80">Auto-remediation</span>
                <div className={`w-12 h-6 rounded-full transition-colors ${autopilotEnabled ? 'bg-green-500/30' : 'bg-gray-500/30'}`} onClick={() => setAutopilotEnabled(!autopilotEnabled)}>
                  <div className={`w-5 h-5 rounded-full bg-white/80 transition-transform mt-0.5 cursor-pointer ${autopilotEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Auto-generated PRs</span>
                  <span className="text-green-400/90 font-medium">23 this month</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Tickets created</span>
                  <span className="text-blue-400/90 font-medium">12 pending</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Config updates</span>
                  <span className="text-purple-400/90 font-medium">8 deployed</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Success rate</span>
                  <span className="text-green-400/90 font-medium">94%</span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-white/80 font-medium">Recent Actions</h4>
              <div className="space-y-2">
                <div className="p-2 rounded bg-green-500/5 border border-green-500/20">
                  <div className="text-white/90 text-sm font-medium">PR #247 merged</div>
                  <div className="text-white/50 text-xs">Updated TLS config for api.qhaven.com</div>
                </div>
                <div className="p-2 rounded bg-blue-500/5 border border-blue-500/20">
                  <div className="text-white/90 text-sm font-medium">Ticket SEC-1023 created</div>
                  <div className="text-white/50 text-xs">Certificate renewal required</div>
                </div>
                <div className="p-2 rounded bg-purple-500/5 border border-purple-500/20">
                  <div className="text-white/90 text-sm font-medium">Config deployed</div>
                  <div className="text-white/50 text-xs">PQC hybrid enabled on staging</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard()
      case 'discovery':
        return renderDiscovery()
      case 'readiness':
        return renderReadiness()
      case 'monitoring':
        return renderMonitoring()
      case 'automation':
        return renderAutomation()
      case 'compliance':
        return renderCompliance()
      case 'simulation':
        return renderSimulation()
      case 'github':
        return (
          <div className="max-w-6xl mx-auto">
            <GitHubIntegration 
              onNotification={(message, type) => {
                setNotificationMessage(message)
                setShowNotification(true)
                setTimeout(() => setShowNotification(false), 4000)
              }} 
            />
          </div>
        )
      default:
        return renderDashboard()
    }
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Enhanced Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 z-50 bg-green-500/10 border border-green-500/30 text-green-400/90 px-4 py-3 rounded-lg backdrop-blur-xl max-w-md">
          <div className="flex items-start space-x-2">
            <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">{notificationMessage}</p>
            </div>
            <button onClick={() => setShowNotification(false)} className="ml-2 flex-shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Autopilot Chatbox - Bottom Right */}
      <div className="fixed bottom-4 right-4 z-50">
        {!isChatOpen ? (
          <Button
            onClick={() => setIsChatOpen(true)}
            variant="dashboard"
            className="backdrop-blur-xl p-4 rounded-full shadow-lg"
          >
            <Bot className="h-6 w-6 mr-2" />
            <span className="font-medium">Autopilot AI</span>
            <MessageCircle className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Card className="w-96 h-96 bg-black/60 backdrop-blur-xl border border-purple-500/30 shadow-2xl">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="relative p-2 rounded-lg bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-purple-500/10 backdrop-blur-sm border border-purple-500/20">
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/5 to-transparent" />
                    <Bot className="relative h-4 w-4 text-purple-300" />
                  </div>
                  <div>
                    <CardTitle className="text-white/90 text-sm">Autopilot AI</CardTitle>
                    <CardDescription className="text-white/50 text-xs">System-wide context & automation</CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsChatOpen(false)}
                  className="text-white/60 hover:text-white/80 p-1"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex flex-col h-80">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                      msg.sender === 'user' 
                        ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white/90 border border-purple-500/30' 
                        : 'bg-white/5 text-white/80 border border-white/10'
                    }`}>
                      <p className="leading-relaxed">{msg.message}</p>
                      <div className="text-xs text-white/40 mt-1">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white/5 text-white/60 border border-white/10 p-3 rounded-lg text-sm">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-purple-400/60 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-purple-400/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-purple-400/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              
              {/* Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex space-x-2">
                  <Input
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask about crypto assets, PQC readiness, compliance..."
                    className="flex-1 bg-white/5 border-white/10 text-white/90 placeholder:text-white/40 focus:border-purple-500/30"
                    disabled={isTyping}
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!currentMessage.trim() || isTyping}
                    size="sm"
                    variant="dashboard"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Subtle Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(88,28,135,0.02),transparent_70%)]" />
      
      <div className="relative z-10">
        {/* Pill-Shaped Menu Header */}
        <div className="flex justify-center pt-6 pb-8">
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-full px-2 py-2 flex items-center space-x-1">
            {/* Brand */}
            <div className="px-4 py-2">
              <h1 className="text-lg font-bold bg-gradient-to-r from-purple-400/80 via-pink-400/70 to-purple-400/80 bg-clip-text text-transparent">
                qhaven
              </h1>
            </div>
            
            {/* Separator */}
            <div className="w-px h-6 bg-white/10" />
            
            {/* Menu Items */}
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeTab === item.id
                      ? 'bg-purple-500/20 text-purple-300/90 border border-purple-500/30'
                      : 'text-white/60 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              )
            })}
            
            {/* Separator */}
            <div className="w-px h-6 bg-white/10" />
            
            {/* User */}
            <button className="flex items-center space-x-2 px-4 py-2 rounded-full text-white/60 hover:text-white/80 hover:bg-white/5 transition-all duration-300">
              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                <User className="h-3 w-3" />
              </div>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-6 py-4">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}
