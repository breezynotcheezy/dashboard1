import { useState, useEffect } from 'react';

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  language: string | null;
  updated_at: string;
}

export interface ClassicalCryptoMatch {
  file: string;
  line: number;
  match: string;
  type: 'algorithm' | 'library' | 'function';
  severity: 'high' | 'medium' | 'low';
  description: string;
}

export interface ScanResult {
  repository: string;
  scanId: string;
  timestamp: string;
  totalFiles: number;
  scannedFiles: number;
  matches: ClassicalCryptoMatch[];
  summary: {
    high: number;
    medium: number;
    low: number;
  };
}

export interface GitHubUser {
  id: number;
  login: string;
  name: string;
  email: string;
  avatar_url: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export function useGitHub() {
  const [isConnected, setIsConnected] = useState(false);
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [scanResults, setScanResults] = useState<Map<string, ScanResult>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get session ID from localStorage
  const getSessionId = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('github_session_id');
    }
    return null;
  };

  // Set session ID in localStorage
  const setSessionId = (sessionId: string | null) => {
    if (typeof window !== 'undefined') {
      if (sessionId) {
        localStorage.setItem('github_session_id', sessionId);
      } else {
        localStorage.removeItem('github_session_id');
      }
    }
  };

  // Check if user is connected on mount
  useEffect(() => {
    const sessionId = getSessionId();
    if (sessionId) {
      fetchRepos();
    }
  }, []);

  const connectToGitHub = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      // Get OAuth URL
      const response = await fetch(`${API_BASE}/github/auth/url`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get OAuth URL');
      }

      // Store state for callback verification
      localStorage.setItem('github_oauth_state', data.state);

      // Open OAuth popup
      const popup = window.open(
        data.url,
        'github-oauth',
        'width=600,height=700,scrollbars=yes,resizable=yes'
      );

      // Listen for OAuth callback
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;

        if (event.data.type === 'GITHUB_OAUTH_SUCCESS') {
          popup?.close();
          handleOAuthCallback(event.data.code, event.data.state);
          window.removeEventListener('message', handleMessage);
        } else if (event.data.type === 'GITHUB_OAUTH_ERROR') {
          popup?.close();
          setError(event.data.error || 'OAuth failed');
          setLoading(false);
          window.removeEventListener('message', handleMessage);
        }
      };

      window.addEventListener('message', handleMessage);

      // Check if popup was closed manually
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', handleMessage);
          setLoading(false);
        }
      }, 1000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to GitHub');
      setLoading(false);
    }
  };

  const handleOAuthCallback = async (code: string, state: string): Promise<void> => {
    try {
      const storedState = localStorage.getItem('github_oauth_state');
      if (state !== storedState) {
        throw new Error('Invalid OAuth state');
      }

      const response = await fetch(`${API_BASE}/github/auth/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, state }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'OAuth callback failed');
      }

      setSessionId(data.sessionId);
      setUser(data.user);
      setIsConnected(true);
      localStorage.removeItem('github_oauth_state');

      // Fetch repos after successful connection
      await fetchRepos();

    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth callback failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchRepos = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const sessionId = getSessionId();
      if (!sessionId) {
        throw new Error('No session ID found');
      }

      const response = await fetch(`${API_BASE}/github/repos`, {
        headers: {
          'x-session-id': sessionId,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          // Session expired
          disconnect();
          throw new Error('Session expired. Please reconnect to GitHub.');
        }
        throw new Error(data.error || 'Failed to fetch repositories');
      }

      setRepos(data);
      setIsConnected(true);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch repositories');
      if (err instanceof Error && err.message.includes('Session expired')) {
        setIsConnected(false);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const scanRepository = async (repoFullName: string): Promise<string> => {
    try {
      setError(null);

      const sessionId = getSessionId();
      if (!sessionId) {
        throw new Error('No session ID found');
      }

      const response = await fetch(`${API_BASE}/github/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-session-id': sessionId,
        },
        body: JSON.stringify({ repository: repoFullName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start scan');
      }

      return data.scanId;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start scan');
      throw err;
    }
  };

  const getScanResult = async (scanId: string): Promise<any> => {
    try {
      const sessionId = getSessionId();
      if (!sessionId) {
        throw new Error('No session ID found');
      }

      const response = await fetch(`${API_BASE}/github/scan/${scanId}`, {
        headers: {
          'x-session-id': sessionId,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get scan result');
      }

      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get scan result');
      throw err;
    }
  };

  const pollScanResult = async (scanId: string): Promise<ScanResult> => {
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          const result = await getScanResult(scanId);
          
          if (result.status === 'completed') {
            setScanResults(prev => new Map(prev).set(scanId, result.result));
            resolve(result.result);
          } else if (result.status === 'failed') {
            reject(new Error(result.error || 'Scan failed'));
          } else {
            // Still running, poll again in 2 seconds
            setTimeout(poll, 2000);
          }
        } catch (err) {
          reject(err);
        }
      };

      poll();
    });
  };

  const disconnect = async (): Promise<void> => {
    try {
      const sessionId = getSessionId();
      if (sessionId) {
        await fetch(`${API_BASE}/github/disconnect`, {
          method: 'POST',
          headers: {
            'x-session-id': sessionId,
          },
        });
      }
    } catch (err) {
      console.error('Error disconnecting:', err);
    } finally {
      setSessionId(null);
      setIsConnected(false);
      setUser(null);
      setRepos([]);
      setScanResults(new Map());
      setError(null);
    }
  };

  return {
    isConnected,
    user,
    repos,
    scanResults,
    loading,
    error,
    connectToGitHub,
    fetchRepos,
    scanRepository,
    getScanResult,
    pollScanResult,
    disconnect,
  };
}
