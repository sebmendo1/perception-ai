'use client'

import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Copy, Check } from 'lucide-react'
import { toast } from 'sonner'

interface IntegrationCodeProps {
  apiKey: string
}

export function IntegrationCode({ apiKey }: IntegrationCodeProps) {
  const [copied, setCopied] = useState(false)

  const codeSnippet = `// Install the Perception AI SDK
// npm install @perception-ai/sdk

import { PerceptionAI } from '@perception-ai/sdk'

const perception = new PerceptionAI({
  apiKey: '${apiKey}'
})

const response = await perception.chat.completions.create({
  messages: [{ role: 'user', content: 'Hello!' }],
  model: 'gpt-4'
})`

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippet)
    setCopied(true)
    toast.success('Code copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Your Integration Code</CardTitle>
            <CardDescription>
              Copy this into your app to start using Perception AI
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="gap-2"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative rounded-lg overflow-hidden border border-border">
          <SyntaxHighlighter
            language="typescript"
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              padding: '1rem',
              fontSize: '0.875rem',
              background: 'hsl(var(--muted))',
            }}
          >
            {codeSnippet}
          </SyntaxHighlighter>
        </div>
      </CardContent>
    </Card>
  )
}
