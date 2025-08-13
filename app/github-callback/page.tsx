"use client"

import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react'

export default function GitHubCallback() {
  useEffect(() => {
    const handleCallback = () => {
      const urlParams = new URLSearchParams(window.location.search)
      const code = urlParams.get('code')
      const state = urlParams.get('state')
      const error = urlParams.get('error')

      if (error) {
        // Send error to parent window
        window.opener?.postMessage({
          type: 'GITHUB_OAUTH_ERROR',
          error: error === 'access_denied' ? 'Access denied by user' : 'OAuth error occurred'
        }, window.location.origin)
        return
      }

      if (code && state) {
        // Send success to parent window
        window.opener?.postMessage({
          type: 'GITHUB_OAUTH_SUCCESS',
          code,
          state
        }, window.location.origin)
      } else {
        // Send error to parent window
        window.opener?.postMessage({
          type: 'GITHUB_OAUTH_ERROR',
          error: 'Missing authorization code or state'
        }, window.location.origin)
      }
    }

    handleCallback()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-blue-100 rounded-full w-fit">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          </div>
          <CardTitle>Connecting to GitHub</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-gray-600">
            Please wait while we complete the GitHub authorization...
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
