'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { Activity, Shield, DollarSign, Copy, Check, Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

interface Project {
  id: string
  name: string
  perception_api_key: string
  created_at: string
}

export default function DashboardOverview() {
  const [loading, setLoading] = useState(true)
  const [project, setProject] = useState<Project | null>(null)
  const [metrics, setMetrics] = useState({
    totalRequests: 0,
    threatsBlocked: 0,
    threatPercentage: '0',
    totalCost: 0,
  })
  const [logs, setLogs] = useState<Array<{
    id: string
    timestamp: string
    session_id: string | null
    status: string
    flag_reason: string | null
    model: string
    total_tokens: number | null
    cost_usd: string
    latency_ms: number
  }>>([])
  const [copied, setCopied] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setLoading(false)
        return
      }

      const { data: projectData } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (!projectData) {
        setLoading(false)
        return
      }

      setProject(projectData)

      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: logsData } = await supabase
        .from('telemetry_logs')
        .select('*')
        .eq('project_id', projectData.id)
        .gte('timestamp', thirtyDaysAgo.toISOString())

      const totalRequests = logsData?.length || 0
      const threatsBlocked = logsData?.filter(l => l.status === 'blocked').length || 0
      const totalCost = logsData?.reduce((sum, l) => sum + (parseFloat(l.cost_usd) || 0), 0) || 0

      setMetrics({
        totalRequests,
        threatsBlocked,
        threatPercentage: totalRequests > 0 ? ((threatsBlocked / totalRequests) * 100).toFixed(1) : '0',
        totalCost,
      })

      const { data: recentLogs } = await supabase
        .from('telemetry_logs')
        .select('*')
        .eq('project_id', projectData.id)
        .order('timestamp', { ascending: false })
        .limit(10)

      setLogs(recentLogs || [])
      setLoading(false)
    } catch {
      console.error('Error loading data')
      setLoading(false)
    }
  }, [])

  const copyApiKey = async () => {
    if (!project?.perception_api_key) return
    
    try {
      await navigator.clipboard.writeText(project.perception_api_key)
      setCopied(true)
      toast.success('API key copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy API key')
    }
  }

  useEffect(() => {
    void loadData()
  }, [loadData])

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">No project found. Please complete onboarding.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground">
            Monitor your AI guardrails and API usage
          </p>
        </div>
        <Button onClick={loadData} variant="outline" size="sm" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* API Key Card */}
      <Card>
        <CardHeader>
          <CardTitle>Your Perception API Key</CardTitle>
          <CardDescription>
            Use this key to authenticate requests to the Perception AI gateway
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-lg bg-muted px-4 py-3 font-mono text-sm">
              {project.perception_api_key}
            </code>
            <Button onClick={copyApiKey} variant="outline" size="icon">
              {copied ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Include this key in the Authorization header: <code className="text-foreground">Bearer {project.perception_api_key?.substring(0, 12)}...</code>
          </p>
        </CardContent>
      </Card>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Threats Blocked</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.threatsBlocked}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.threatPercentage}% of total requests
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Token Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.totalCost.toFixed(4)}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-muted-foreground">
              No activity yet. Make your first API call to see logs here.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Session ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Tokens</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Latency</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs">
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {log.session_id ? log.session_id.substring(0, 8) : '-'}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={log.status} reason={log.flag_reason} />
                    </TableCell>
                    <TableCell className="font-mono text-xs">{log.model}</TableCell>
                    <TableCell>{log.total_tokens?.toLocaleString() || '-'}</TableCell>
                    <TableCell className="font-mono text-xs">
                      ${parseFloat(log.cost_usd || '0').toFixed(6)}
                    </TableCell>
                    <TableCell>{log.latency_ms}ms</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatusBadge({ status, reason }: { status: string; reason?: string | null }) {
  if (status === 'success') {
    return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">Success</Badge>
  }
  if (status === 'blocked') {
    return (
      <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20" title={reason || undefined}>
        Blocked
      </Badge>
    )
  }
  return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">Error</Badge>
}
