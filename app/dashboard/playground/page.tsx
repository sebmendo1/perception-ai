'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Send, Loader2, CheckCircle2, XCircle, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useChat } from 'ai/react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface PipelineStep {
  id: string
  label: string
  status: 'pending' | 'active' | 'success' | 'error'
  timestamp?: number
  details?: string
}

export default function PlaygroundPage() {
  const [perceptionApiKey, setPerceptionApiKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini')
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    { id: 'received', label: 'Request Received', status: 'pending' },
    { id: 'validated', label: 'API Key Validated', status: 'pending' },
    { id: 'guardrails', label: 'Guardrails Check', status: 'pending' },
    { id: 'injected', label: 'System Prompt Injected', status: 'pending' },
    { id: 'llm', label: 'LLM Called', status: 'pending' },
    { id: 'streamed', label: 'Response Streamed', status: 'pending' },
    { id: 'logged', label: 'Telemetry Logged', status: 'pending' },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const loadPerceptionKey = useCallback(async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setLoading(false)
        return
      }

      const { data: project } = await supabase
        .from('projects')
        .select('perception_api_key')
        .eq('user_id', user.id)
        .single()

      if (project) {
        setPerceptionApiKey(project.perception_api_key)
      }

      setLoading(false)
    } catch (error) {
      console.error('Error loading perception key:', error)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPerceptionKey()
  }, [loadPerceptionKey])

  const { messages, input, handleInputChange, handleSubmit, isLoading, setMessages } = useChat({
    api: '/api/v1/chat',
    headers: perceptionApiKey
      ? { Authorization: `Bearer ${perceptionApiKey}` }
      : {},
    body: {
      model: selectedModel,
    },
    onResponse: () => {
      updatePipelineStep('received', 'success')
      updatePipelineStep('validated', 'success')
      updatePipelineStep('guardrails', 'success', 'All checks passed')
      updatePipelineStep('injected', 'success')
      updatePipelineStep('llm', 'active', `Streaming from ${selectedModel}...`)
    },
    onFinish: () => {
      updatePipelineStep('llm', 'success')
      updatePipelineStep('streamed', 'success')
      updatePipelineStep('logged', 'success', 'Tokens and cost recorded')
    },
    onError: (error) => {
      if (error.message.includes('Blocked')) {
        updatePipelineStep('guardrails', 'error', error.message)
      } else {
        updatePipelineStep('llm', 'error', error.message)
      }
    },
  })

  const updatePipelineStep = (
    stepId: string,
    status: 'pending' | 'active' | 'success' | 'error',
    details?: string
  ) => {
    setPipelineSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? { ...step, status, timestamp: Date.now(), details }
          : step
      )
    )
  }

  const resetPipeline = () => {
    setPipelineSteps((prev) =>
      prev.map((step) => ({ ...step, status: 'pending', timestamp: undefined, details: undefined }))
    )
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    resetPipeline()
    updatePipelineStep('received', 'active')
    updatePipelineStep('validated', 'active')
    handleSubmit(e)
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!perceptionApiKey) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">No project found. Please complete onboarding.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Playground</h1>
        <p className="text-muted-foreground">
          Test your AI configuration and inspect the request pipeline
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chat Interface */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Chat Interface</CardTitle>
                <div className="mt-1 flex items-center gap-2">
                  <Label htmlFor="model-select" className="text-sm text-muted-foreground">
                    Model:
                  </Label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger id="model-select" className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                      <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                      <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                      <SelectItem value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</SelectItem>
                      <SelectItem value="claude-3-5-haiku-20241022">Claude 3.5 Haiku</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {messages.length > 0 && (
                <Button
                  onClick={() => {
                    setMessages([])
                    resetPipeline()
                  }}
                  variant="outline"
                  size="sm"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            {/* Messages */}
            <div className="mb-4 flex-1 space-y-4 overflow-y-auto rounded-lg border border-border bg-muted/30 p-4" style={{ minHeight: '400px', maxHeight: '500px' }}>
              {messages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Send a message to start testing
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex flex-col ${
                      message.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {message.role === 'user' ? 'You' : 'Assistant'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {message.createdAt ? new Date(message.createdAt).toLocaleTimeString() : 'Just now'}
                      </span>
                    </div>
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-foreground border border-border'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={onSubmit} className="flex gap-2">
              <Textarea
                value={input}
                onChange={handleInputChange}
                placeholder="Type your message... (Shift+Enter for new line)"
                rows={2}
                className="resize-none"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (input.trim()) {
                      onSubmit(e as unknown as React.FormEvent<HTMLFormElement>)
                    }
                  }
                }}
              />
              <Button type="submit" disabled={isLoading || !input.trim()}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Pipeline Inspector */}
        <Card>
          <CardHeader>
            <CardTitle>Perception Inspector</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pipelineSteps.map((step, index) => (
                <div key={step.id}>
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {step.status === 'pending' && (
                        <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                      )}
                      {step.status === 'active' && (
                        <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                      )}
                      {step.status === 'success' && (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      )}
                      {step.status === 'error' && (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-sm font-medium ${
                            step.status === 'pending'
                              ? 'text-muted-foreground'
                              : step.status === 'error'
                              ? 'text-red-500'
                              : 'text-foreground'
                          }`}
                        >
                          {step.label}
                        </p>
                        {step.timestamp && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(step.timestamp).toLocaleTimeString()}
                          </span>
                        )}
                      </div>
                      {step.details && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {step.details}
                        </p>
                      )}
                    </div>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="ml-2.5 mt-2 h-4 w-0.5 bg-border" />
                  )}
                </div>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">API Key</span>
                <code className="rounded bg-muted px-2 py-1 text-xs font-mono">
                  {perceptionApiKey ? perceptionApiKey.substring(0, 8) : ''}...
                </code>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Model</span>
                <Badge variant="outline">{selectedModel}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge
                  variant="outline"
                  className={
                    isLoading
                      ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                      : 'bg-green-500/10 text-green-500 border-green-500/20'
                  }
                >
                  {isLoading ? 'Processing' : 'Ready'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
