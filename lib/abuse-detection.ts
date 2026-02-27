interface RequestMetrics {
  timestamp: number
  endpoint: string
  identifier: string
}

const requestLog = new Map<string, RequestMetrics[]>()

export function analyzeRequestPattern(
  identifier: string,
  endpoint: string
): { suspicious: boolean; reason?: string } {
  const now = Date.now()
  const userRequests = requestLog.get(identifier) || []
  
  userRequests.push({ timestamp: now, endpoint, identifier })
  
  const recentRequests = userRequests.filter(r => now - r.timestamp < 3600000)
  requestLog.set(identifier, recentRequests)
  
  const last5Min = recentRequests.filter(r => now - r.timestamp < 300000)
  if (last5Min.length > 10) {
    return { suspicious: true, reason: 'high_frequency' }
  }
  
  const duplicates = recentRequests.filter(r => r.endpoint === endpoint)
  if (duplicates.length > 5) {
    return { suspicious: true, reason: 'duplicate_requests' }
  }
  
  if (recentRequests.length >= 2) {
    const timeDiff = now - recentRequests[recentRequests.length - 2].timestamp
    if (timeDiff < 2000) {
      return { suspicious: true, reason: 'too_fast' }
    }
  }
  
  return { suspicious: false }
}

export function clearOldRequests(): void {
  const now = Date.now()
  const oneHourAgo = now - 3600000
  
  for (const [identifier, requests] of requestLog.entries()) {
    const recentRequests = requests.filter(r => r.timestamp > oneHourAgo)
    if (recentRequests.length === 0) {
      requestLog.delete(identifier)
    } else {
      requestLog.set(identifier, recentRequests)
    }
  }
}

setInterval(clearOldRequests, 300000)
