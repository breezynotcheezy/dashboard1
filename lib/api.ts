export type CoverageResponse = {
  success?: boolean
  data?: {
    categories?: {
      tls?: number
      certs?: number
      keystores?: number
      repos?: number
      cicd?: number
    }
    code?: {
      connectedRepos?: number
      totalRepos?: number
    }
    // Fallback generic shape support
    [key: string]: any
  }
}

export type StartScanResponse = {
  success?: boolean
  message?: string
  data?: {
    scanJobId: string
    status: string
    estimatedDuration?: string
  }
}

export type AssetsResponse = {
  success?: boolean
  data?: {
    assets: Array<{ id: string; [key: string]: any }>
    total?: number
  }
}

export const BACKEND_BASE_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001').replace(/\/$/, '')

async function http<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed: ${res.status}`)
  }
  try {
    return (await res.json()) as T
  } catch {
    // Some endpoints might return raw data
    return {} as T
  }
}

export const api = {
  async getCoverage(): Promise<CoverageResponse> {
    return http<CoverageResponse>(`${BACKEND_BASE_URL}/api/discovery/coverage`)
  },
  async startDiscoveryScan(targets: Array<{ type: 'tls' | 'repository' | 'keystore' | 'cicd'; value: string }>): Promise<StartScanResponse> {
    return http<StartScanResponse>(`${BACKEND_BASE_URL}/api/discovery/scan`, {
      method: 'POST',
      body: JSON.stringify({ targets }),
    })
  },
  async getAssets(params?: Record<string, string | number | boolean>): Promise<AssetsResponse> {
    const qs = params
      ? '?' + Object.entries(params).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&')
      : ''
    return http<AssetsResponse>(`${BACKEND_BASE_URL}/api/discovery/assets${qs}`)
  },
  async generateSBOM(assetIds: string[], format: 'json' | 'xml' | 'spdx' = 'json'): Promise<any> {
    return http<any>(`${BACKEND_BASE_URL}/api/discovery/sbom`, {
      method: 'POST',
      body: JSON.stringify({ assetIds, format }),
    })
  },
  async getScanStatus(jobId: string): Promise<any> {
    return http<any>(`${BACKEND_BASE_URL}/api/discovery/scan/${encodeURIComponent(jobId)}/status`)
  }
}

export default api
