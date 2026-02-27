'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Loader2, Save, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface GuardrailConfig {
  block_injections: boolean
  block_competitors: boolean
  redact_pii: boolean
}

export default function RulesEnginePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [projectId, setProjectId] = useState<string | null>(null)
  
  const [systemPrompt, setSystemPrompt] = useState('')
  const [guardrails, setGuardrails] = useState<GuardrailConfig>({
    block_injections: true,
    block_competitors: false,
    redact_pii: false,
  })
  
  const [openaiKey, setOpenaiKey] = useState('')
  const [anthropicKey, setAnthropicKey] = useState('')
  const [showOpenaiKey, setShowOpenaiKey] = useState(false)
  const [showAnthropicKey, setShowAnthropicKey] = useState(false)

  useEffect(() => {
    loadConfiguration()
  }, [])

  async function loadConfiguration() {
    try {
      const supabase = createClient()
      
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      const { data: project } = await supabase
        .from('projects')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!project) {
        setLoading(false)
        return
      }

      setProjectId(project.id)

      const { data: config } = await supabase
        .from('configurations')
        .select('*')
        .eq('project_id', project.id)
        .single()

      if (config) {
        setSystemPrompt(config.system_prompt || '')
        setGuardrails(config.guardrails || {
          block_injections: true,
          block_competitors: false,
          redact_pii: false,
        })
      }

      const { data: keys } = await supabase
        .from('provider_keys')
        .select('*')
        .eq('project_id', project.id)

      if (keys) {
        const openai = keys.find(k => k.provider_name === 'openai')
        const anthropic = keys.find(k => k.provider_name === 'anthropic')
        
        if (openai) setOpenaiKey(openai.api_key)
        if (anthropic) setAnthropicKey(anthropic.api_key)
      }

      setLoading(false)
    } catch (error) {
      console.error('Error loading configuration:', error)
      setLoading(false)
    }
  }

  async function saveConfiguration() {
    if (!projectId) return

    setSaving(true)
    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('configurations')
        .update({
          system_prompt: systemPrompt,
          guardrails: guardrails,
        })
        .eq('project_id', projectId)

      if (error) throw error

      toast.success('Configuration saved successfully!')
    } catch (error) {
      console.error('Error saving configuration:', error)
      toast.error('Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  async function saveProviderKey(provider: 'openai' | 'anthropic', apiKey: string) {
    if (!projectId || !apiKey) return

    setSaving(true)
    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('provider_keys')
        .upsert({
          project_id: projectId,
          provider_name: provider,
          api_key: apiKey,
        }, {
          onConflict: 'project_id,provider_name'
        })

      if (error) throw error

      toast.success(`${provider.charAt(0).toUpperCase() + provider.slice(1)} API key saved successfully!`)
    } catch (error) {
      console.error('Error saving API key:', error)
      toast.error('Failed to save API key')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!projectId) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">No project found. Please complete onboarding.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Rules Engine</h1>
        <p className="text-muted-foreground">
          Configure your AI system prompts, guardrails, and provider keys
        </p>
      </div>

      {/* System Prompt Editor */}
      <Card>
        <CardHeader>
          <CardTitle>Master System Prompt</CardTitle>
          <CardDescription>
            This prompt is automatically injected at the start of every conversation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="You are a helpful AI assistant..."
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={10}
            className="font-mono text-sm"
          />
          <div className="flex justify-between">
            <p className="text-xs text-muted-foreground">
              {systemPrompt.length} characters
            </p>
            <Button onClick={saveConfiguration} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Prompt
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Guardrails */}
      <Card>
        <CardHeader>
          <CardTitle>Security Guardrails</CardTitle>
          <CardDescription>
            Enable or disable security checks on incoming requests
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="block-injections" className="text-base">
                Block Prompt Injections
              </Label>
              <p className="text-sm text-muted-foreground">
                Detect and block attempts to override system instructions
              </p>
            </div>
            <Switch
              id="block-injections"
              checked={guardrails.block_injections}
              onCheckedChange={(checked) =>
                setGuardrails({ ...guardrails, block_injections: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="block-competitors" className="text-base">
                Block Competitor Mentions
              </Label>
              <p className="text-sm text-muted-foreground">
                Prevent users from asking about competing AI products
              </p>
            </div>
            <Switch
              id="block-competitors"
              checked={guardrails.block_competitors}
              onCheckedChange={(checked) =>
                setGuardrails({ ...guardrails, block_competitors: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="redact-pii" className="text-base">
                Redact PII
              </Label>
              <p className="text-sm text-muted-foreground">
                Automatically redact emails, phone numbers, and sensitive data
              </p>
            </div>
            <Switch
              id="redact-pii"
              checked={guardrails.redact_pii}
              onCheckedChange={(checked) =>
                setGuardrails({ ...guardrails, redact_pii: checked })
              }
            />
          </div>

          <div className="flex justify-end pt-4">
            <Button onClick={saveConfiguration} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Guardrails
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Provider Keys */}
      <Card>
        <CardHeader>
          <CardTitle>LLM Provider Keys</CardTitle>
          <CardDescription>
            Store your API keys securely (BYOK - Bring Your Own Key)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="openai" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="openai">OpenAI</TabsTrigger>
              <TabsTrigger value="anthropic">Anthropic</TabsTrigger>
            </TabsList>

            <TabsContent value="openai" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="openai-key">API Key</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="openai-key"
                      type={showOpenaiKey ? 'text' : 'password'}
                      placeholder="sk-..."
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      className="font-mono"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                    >
                      {showOpenaiKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <Button
                    onClick={() => saveProviderKey('openai', openaiKey)}
                    disabled={saving || !openaiKey}
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Save'
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Get your API key from{' '}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    platform.openai.com
                  </a>
                </p>
              </div>
            </TabsContent>

            <TabsContent value="anthropic" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="anthropic-key">API Key</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="anthropic-key"
                      type={showAnthropicKey ? 'text' : 'password'}
                      placeholder="sk-ant-..."
                      value={anthropicKey}
                      onChange={(e) => setAnthropicKey(e.target.value)}
                      className="font-mono"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowAnthropicKey(!showAnthropicKey)}
                    >
                      {showAnthropicKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <Button
                    onClick={() => saveProviderKey('anthropic', anthropicKey)}
                    disabled={saving || !anthropicKey}
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Save'
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Get your API key from{' '}
                  <a
                    href="https://console.anthropic.com/settings/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    console.anthropic.com
                  </a>
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-4 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
            <p className="text-sm text-yellow-500">
              <strong>Note:</strong> Keys are currently stored as plain text. Encryption
              with Supabase Vault will be added in a future update.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
