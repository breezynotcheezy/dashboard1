"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { useGitHub, GitHubRepo, ScanResult, ClassicalCryptoMatch } from '@/hooks/useGitHub'
import { 
  Github, 
  Scan, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Search, 
  RefreshCw, 
  ExternalLink,
  Shield,
  FileText,
  GitBranch,
  User,
  Calendar,
  Eye,
  X,
  Loader2
} from 'lucide-react'

interface GitHubIntegrationProps {
  onNotification?: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function GitHubIntegration({ onNotification }: GitHubIntegrationProps) {
  const {
    isConnected,
    user,
    repos,
    scanResults,
    loading,
    error,
    connectToGitHub,
    fetchRepos,
    scanRepository,
    pollScanResult,
    disconnect,
  } = useGitHub()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null)
  const [activeScanId, setActiveScanId] = useState<string | null>(null)
  const [scanProgress, setScanProgress] = useState(0)
  const [currentScanResult, setCurrentScanResult] = useState<ScanResult | null>(null)

  const filteredRepos = repos.filter(repo =>
    repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    repo.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleConnect = async () => {
    try {
      await connectToGitHub()
      onNotification?.('Successfully connected to GitHub!', 'success')
    } catch (err) {
      onNotification?.('Failed to connect to GitHub', 'error')
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnect()
      setSelectedRepo(null)
      setCurrentScanResult(null)
      onNotification?.('Disconnected from GitHub', 'info')
    } catch (err) {
      onNotification?.('Error disconnecting from GitHub', 'error')
    }
  }

  const handleScanRepo = async (repo: GitHubRepo) => {
    try {
      setSelectedRepo(repo)
      setScanProgress(0)
      
      const scanId = await scanRepository(repo.full_name)
      setActiveScanId(scanId)
      
      onNotification?.(`Started scanning ${repo.name}...`, 'info')
      
      // Simulate progress while scanning
      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + Math.random() * 10
        })
      }, 1000)

      const result = await pollScanResult(scanId)
      
      clearInterval(progressInterval)
      setScanProgress(100)
      setCurrentScanResult(result)
      setActiveScanId(null)
      
      const totalIssues = result.summary.high + result.summary.medium + result.summary.low
      onNotification?.(`Scan completed! Found ${totalIssues} classical crypto issues in ${repo.name}`, 
        totalIssues > 0 ? 'error' : 'success')
      
    } catch (err) {
      setActiveScanId(null)
      setScanProgress(0)
      onNotification?.(`Failed to scan ${repo.name}`, 'error')
    }
  }

  const getSeverityColor = (severity: 'high' | 'medium' | 'low') => {
    switch (severity) {
      case 'high': return 'destructive'
      case 'medium': return 'default'
      case 'low': return 'secondary'
    }
  }

  const getSeverityIcon = (severity: 'high' | 'medium' | 'low') => {
    switch (severity) {
      case 'high': return <AlertTriangle className="h-4 w-4" />
      case 'medium': return <Shield className="h-4 w-4" />
      case 'low': return <Eye className="h-4 w-4" />
    }
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-800 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            GitHub Integration Error
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-700 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!isConnected) {
    return (
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-gray-100 rounded-full w-fit">
            <Github className="h-8 w-8 text-gray-600" />
          </div>
          <CardTitle>Connect to GitHub</CardTitle>
          <CardDescription>
            Connect your GitHub account to scan repositories for classical cryptography usage
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button 
            onClick={handleConnect} 
            disabled={loading}
            className="w-full max-w-sm"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Github className="mr-2 h-4 w-4" />
                Connect GitHub Account
              </>
            )}
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            We'll scan your repositories for deprecated cryptographic algorithms like DES, RC4, MD5, and SHA-1
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Connected User Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={user?.avatar_url} 
                alt={user?.name || user?.login} 
                className="w-10 h-10 rounded-full"
              />
              <div>
                <CardTitle className="text-lg">{user?.name || user?.login}</CardTitle>
                <CardDescription>Connected to GitHub</CardDescription>
              </div>
            </div>
            <Button variant="outline" onClick={handleDisconnect}>
              <X className="mr-2 h-4 w-4" />
              Disconnect
            </Button>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="repositories" className="space-y-4">
        <TabsList>
          <TabsTrigger value="repositories">Repositories</TabsTrigger>
          <TabsTrigger value="scan-results">Scan Results</TabsTrigger>
        </TabsList>

        <TabsContent value="repositories" className="space-y-4">
          {/* Repository Search */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Your Repositories</CardTitle>
                  <CardDescription>
                    Select a repository to scan for classical cryptography usage
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={fetchRepos} disabled={loading}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-4">
                <Search className="h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search repositories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>

              <div className="grid gap-4">
                {filteredRepos.map((repo) => (
                  <Card key={repo.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <GitBranch className="h-4 w-4 text-gray-500" />
                            <h3 className="font-semibold">{repo.name}</h3>
                            {repo.private && (
                              <Badge variant="secondary" className="text-xs">Private</Badge>
                            )}
                            {repo.language && (
                              <Badge variant="outline" className="text-xs">{repo.language}</Badge>
                            )}
                          </div>
                          {repo.description && (
                            <p className="text-sm text-gray-600 mb-2">{repo.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Updated {new Date(repo.updated_at).toLocaleDateString()}
                            </span>
                            <a 
                              href={repo.html_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 hover:text-blue-600"
                            >
                              <ExternalLink className="h-3 w-3" />
                              View on GitHub
                            </a>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {activeScanId && selectedRepo?.id === repo.id ? (
                            <div className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span className="text-sm">Scanning...</span>
                            </div>
                          ) : (
                            <Button 
                              onClick={() => handleScanRepo(repo)}
                              disabled={loading || !!activeScanId}
                              size="sm"
                            >
                              <Scan className="mr-2 h-4 w-4" />
                              Scan
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {activeScanId && selectedRepo?.id === repo.id && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span>Scanning for classical crypto...</span>
                            <span>{Math.round(scanProgress)}%</span>
                          </div>
                          <Progress value={scanProgress} className="h-2" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredRepos.length === 0 && !loading && (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm ? 'No repositories match your search.' : 'No repositories found.'}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scan-results" className="space-y-4">
          {currentScanResult ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Scan Results: {currentScanResult.repository}
                </CardTitle>
                <CardDescription>
                  Scanned {currentScanResult.scannedFiles} of {currentScanResult.totalFiles} files
                  • {new Date(currentScanResult.timestamp).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {currentScanResult.summary.high}
                      </div>
                      <div className="text-sm text-gray-600">High Severity</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {currentScanResult.summary.medium}
                      </div>
                      <div className="text-sm text-gray-600">Medium Severity</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-yellow-600">
                        {currentScanResult.summary.low}
                      </div>
                      <div className="text-sm text-gray-600">Low Severity</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {currentScanResult.matches.length === 0 ? '✓' : currentScanResult.matches.length}
                      </div>
                      <div className="text-sm text-gray-600">Total Issues</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Issues List */}
                {currentScanResult.matches.length > 0 ? (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg">Issues Found</h3>
                    {currentScanResult.matches.map((match, index) => (
                      <Card key={index} className="border-l-4 border-l-red-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getSeverityIcon(match.severity)}
                                <Badge variant={getSeverityColor(match.severity)}>
                                  {match.severity.toUpperCase()}
                                </Badge>
                                <Badge variant="outline">{match.type}</Badge>
                              </div>
                              <h4 className="font-semibold mb-1">{match.match}</h4>
                              <p className="text-sm text-gray-600 mb-2">{match.description}</p>
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span>📁 {match.file}</span>
                                <span>📍 Line {match.line}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 mb-2">
                      No Classical Crypto Issues Found!
                    </h3>
                    <p className="text-gray-600">
                      This repository appears to be free of deprecated cryptographic algorithms.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Scan className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  No Scan Results Yet
                </h3>
                <p className="text-gray-500">
                  Scan a repository to see classical cryptography analysis results here.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
