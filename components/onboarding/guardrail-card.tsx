import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'

interface GuardrailCardProps {
  id: string
  title: string
  description: string
  details: string
  enabled: boolean
  onToggle: (id: string, enabled: boolean) => void
  examples?: string[]
}

export function GuardrailCard({
  id,
  title,
  description,
  details,
  enabled,
  onToggle,
  examples,
}: GuardrailCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg">{title}</CardTitle>
              {enabled && (
                <Badge variant="default" className="text-xs">
                  Active
                </Badge>
              )}
            </div>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
          <Switch
            checked={enabled}
            onCheckedChange={(checked) => onToggle(id, checked)}
          />
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible>
          <AccordionItem value="details" className="border-none">
            <AccordionTrigger className="text-sm font-medium hover:no-underline">
              Learn more
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 text-sm text-muted-foreground">
                <div className="whitespace-pre-line">{details}</div>
                {examples && examples.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Examples:</p>
                    <ul className="space-y-1 pl-4">
                      {examples.map((example, idx) => (
                        <li key={idx} className="list-disc">
                          {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}
