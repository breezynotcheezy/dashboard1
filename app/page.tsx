"use client"

import { useState, useEffect, useRef } from "react"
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

  const renderDashboard = () => (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Clean Welcome Section */}
      <div className="flex items-center py-6">
  <h1 className="text-3xl font-bold text-white/95 mb-0 mr-3 tracking-tight">pqc dashboard</h1>
  <span className="relative group">
    <HelpCircle className="h-6 w-6 text-white/60 hover:text-cyan-400 transition-colors cursor-pointer" />
    <span className="absolute left-8 top-1/2 -translate-y-1/2 bg-black/90 text-white text-xs rounded px-3 py-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
      Welcome to your PQC Dashboard!<br/>View quantum migration progress, run crypto discovery, and access compliance tools.<br/>Need help? Click any <HelpCircle className='inline h-4 w-4 text-cyan-400' /> icon for tips.
    </span>
  </span>
</div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <Card className="bg-black/40 backdrop-blur-xl border-white/10 text-center group hover:border-purple-500/20 transition-all duration-300">
          <CardContent className="p-6">
            <div className="text-2xl font-bold bg-gradient-to-r from-purple-400/90 to-purple-300/80 bg-clip-text text-transparent mb-1">47</div>
            <div className="text-white/50 text-sm">Crypto Assets</div>
            <div className="text-purple-400/60 text-xs mt-1">Auto-discovered</div>
          </CardContent>
        </Card>
        <Card className="bg-black/40 backdrop-blur-xl border-white/10 text-center group hover:border-pink-500/20 transition-all duration-300">
          <CardContent className="p-6">
            <div className="text-2xl font-bold bg-gradient-to-r from-pink-400/90 to-pink-300/80 bg-clip-text text-transparent mb-1">73%</div>
            <div className="text-white/50 text-sm">PQC Ready</div>
            <div className="text-pink-400/60 text-xs mt-1">Weighted score</div>
          </CardContent>
        </Card>
        <Card className="bg-black/40 backdrop-blur-xl border-white/10 text-center group hover:border-red-500/20 transition-all duration-300">
          <CardContent className="p-6">
            <div className="text-2xl font-bold bg-gradient-to-r from-red-400/90 to-red-300/80 bg-clip-text text-transparent mb-1">3</div>
            <div className="text-white/50 text-sm">Critical</div>
            <div className="text-red-400/60 text-xs mt-1">Immediate action</div>
          </CardContent>
        </Card>
        <Card className="bg-black/40 backdrop-blur-xl border-white/10 text-center group hover:border-cyan-500/20 transition-all duration-300">
          <CardContent className="p-6">
            <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400/90 to-cyan-300/80 bg-clip-text text-transparent mb-1">{coverageSLOs.current}%</div>
            <div className="text-white/50 text-sm">Coverage SLO</div>
            <div className="text-cyan-400/60 text-xs mt-1">Above target</div>
          </CardContent>
        </Card>
        <Card className="bg-black/40 backdrop-blur-xl border-white/10 text-center group hover:border-blue-500/20 transition-all duration-300">
          <CardContent className="p-6">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-400/90 to-blue-300/80 bg-clip-text text-transparent mb-1">{nsaTimeline.daysUntilCNSA}</div>
            <div className="text-white/50 text-sm">Days to CNSA</div>
            <div className="text-blue-400/60 text-xs mt-1">Jan 1, 2027</div>
          </CardContent>
        </Card>
      </div>

      {/* Primary Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-black/40 backdrop-blur-xl border-white/10 hover:border-purple-500/30 transition-all duration-300 cursor-pointer group" onClick={startCryptoDiscovery}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="relative p-4 rounded-xl bg-gradient-to-br from-purple-500/10 via-purple-400/5 to-purple-500/10 backdrop-blur-sm border border-purple-500/20 group-hover:border-purple-500/40 transition-all duration-300">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/5 to-transparent" />
                <Scan className="relative h-6 w-6 text-purple-300 group-hover:text-purple-200 transition-colors" />
              </div>
              <ArrowRight className="h-5 w-5 text-white/30 group-hover:text-purple-300/60 transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-white/90 mb-2">
              {isScanning ? 'Discovering...' : 'Crypto Discovery'}
            </h3>
            <p className="text-white/60 text-sm mb-3">
              TLS endpoints, cert stores, keystores, code & CI/CD
            </p>
            {isScanning && (
              <div className="space-y-2">
                <Progress value={scanProgress} className="bg-white/10 h-2" />
                <p className="text-purple-300/80 text-xs">{scanProgress}% complete</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-xl border-white/10 hover:border-cyan-500/30 transition-all duration-300 cursor-pointer group" onClick={togglePQCHybrid}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="relative p-4 rounded-xl bg-gradient-to-br from-cyan-500/10 via-cyan-400/5 to-cyan-500/10 backdrop-blur-sm border border-cyan-500/20 group-hover:border-cyan-500/40 transition-all duration-300">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/5 to-transparent" />
                <CloudLightning className="relative h-6 w-6 text-cyan-300 group-hover:text-cyan-200 transition-colors" />
              </div>
              <div className={`w-12 h-6 rounded-full transition-colors backdrop-blur-sm border ${pqcToggleEnabled ? 'bg-gradient-to-r from-cyan-500/20 to-cyan-400/20 border-cyan-500/30' : 'bg-white/10 border-white/20'}`}>
                <div className={`w-5 h-5 rounded-full transition-all mt-0.5 backdrop-blur-sm ${pqcToggleEnabled ? 'translate-x-6 bg-gradient-to-r from-cyan-400 to-cyan-300' : 'translate-x-0.5 bg-white/60'}`} />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white/90 mb-2">PQC Hybrid Toggle</h3>
            <p className="text-white/60 text-sm">
              Edge/CDN hybrid-PQC for Cloudflare, Akamai, F5
            </p>
            <div className="mt-3">
              <Badge className={pqcToggleEnabled ? 'bg-gradient-to-r from-cyan-500/10 to-cyan-400/10 text-cyan-300 border-cyan-500/30 backdrop-blur-sm' : 'bg-white/10 text-white/60 border-white/20 backdrop-blur-sm'}>
                {pqcToggleEnabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-xl border-white/10 hover:border-pink-400/30 transition-all duration-300 cursor-pointer group" onClick={runBlastRadiusSimulation}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="relative p-4 rounded-xl bg-gradient-to-br from-pink-400/10 via-pink-300/5 to-pink-400/10 backdrop-blur-sm border border-pink-400/20 group-hover:border-pink-400/40 transition-all duration-300">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/5 to-transparent" />
                <TestTube className="relative h-6 w-6 text-pink-300 group-hover:text-pink-200 transition-colors" />
              </div>
              <ArrowRight className="h-5 w-5 text-white/30 group-hover:text-pink-300/60 transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-white/90 mb-2">Blast Radius Test</h3>
            <p className="text-white/60 text-sm mb-3">
              Digital-twin ML-KEM rollout simulation
            </p>
            <div className="flex items-center space-x-2">
              <Badge className="bg-gradient-to-r from-pink-500/10 to-pink-400/10 text-pink-300 border-pink-500/30 text-xs backdrop-blur-sm">
                Ready
              </Badge>
              <span className="text-white/40 text-xs">•</span>
              <span className="text-white/50 text-xs">94% compatibility</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* NSA CNSA 2.0 Timeline Tracker */}
      <Card className="bg-black/40 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 flex items-center">
            <div className="relative p-2 rounded-lg bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-purple-500/10 backdrop-blur-sm border border-purple-500/20 mr-3">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/5 to-transparent" />
              <Timer className="relative h-5 w-5 text-purple-300" />
            </div>
            NSA CNSA 2.0 Timeline Tracker
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-white/70">Migration Progress</span>
                  <span className="text-white/90 font-bold">{Math.round((nsaTimeline.migratedSystems / nsaTimeline.totalSystems) * 100)}%</span>
                </div>
                <Progress value={(nsaTimeline.migratedSystems / nsaTimeline.totalSystems) * 100} className="bg-white/10 h-3" />
                <p className="text-white/50 text-sm mt-1">{nsaTimeline.migratedSystems} of {nsaTimeline.totalSystems} systems migrated</p>
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400/90 mb-2">{nsaTimeline.daysUntilCNSA}</div>
              <div className="text-white/70 font-medium">Days Until CNSA 2.0</div>
              <div className="text-white/50 text-sm">January 1, 2027</div>
            </div>
            <div>
              <h4 className="text-white/80 font-medium mb-2">Next Milestone</h4>
              <p className="text-white/70 text-sm">{nsaTimeline.nextMilestone}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => exportReport('nsa-timeline')}>
                <Download className="h-4 w-4 mr-2" />
                Export PKI Plan
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Continuous Monitoring & Delta Scans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-black/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-white/90 flex items-center">
              <div className="relative p-2 rounded-lg bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-purple-500/10 backdrop-blur-sm border border-purple-500/20 mr-3">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/5 to-transparent" />
                <Eye className="relative h-5 w-5 text-purple-300" />
              </div>
              Delta Monitoring & Coverage SLOs
              {isDeltaScanning && (
                <Badge className="ml-2 bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-purple-400/90 border-purple-500/30 backdrop-blur-sm">
                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  Scanning
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <span className="text-white/80">Coverage SLO</span>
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
              <span className="text-white/80">Last Delta Scan</span>
              <span className="text-blue-400/90 font-medium">{coverageSLOs.lastDelta}</span>
            </div>
            {isDeltaScanning && (
              <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/20">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/70">Delta Progress</span>
                  <span className="text-purple-300/80">{deltaProgress}%</span>
                </div>
                <Progress value={deltaProgress} className="bg-white/10 h-2" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-black/40 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-white/90 flex items-center">
              <div className="relative p-2 rounded-lg bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-purple-500/10 backdrop-blur-sm border border-purple-500/20 mr-3">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/5 to-transparent" />
                <Bot className="relative h-5 w-5 text-purple-300" />
              </div>
              Autopilot Remediation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <span className="text-white/80">Auto-remediation</span>
              <div className={`w-12 h-6 rounded-full transition-colors ${autopilotEnabled ? 'bg-green-500/30' : 'bg-gray-500/30'}`}>
                <div className={`w-5 h-5 rounded-full bg-white/80 transition-transform mt-0.5 ${autopilotEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Auto-generated PRs</span>
                <span className="text-green-400/90 font-medium">12 this week</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Tickets created</span>
                <span className="text-blue-400/90 font-medium">8 pending</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Config updates</span>
                <span className="text-purple-400/90 font-medium">3 deployed</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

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
