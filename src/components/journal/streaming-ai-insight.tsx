'use client'

// src/components/journal/streaming-ai-insight.tsx
import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Loader2, Square } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Props {
  entryId: string
}

export function StreamingAIInsight({ entryId }: Props) {
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamedContent, setStreamedContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isComplete, setIsComplete] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const router = useRouter()

  const handleGenerate = async () => {
    setIsStreaming(true)
    setStreamedContent('')
    setError(null)
    setIsComplete(false)
    
    // Create abort controller for cancellation
    const controller = new AbortController()
    abortControllerRef.current = controller
    
    try {
      const response = await fetch('/api/ai/reflect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ entryId }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate reflection')
      }

      if (!response.body) {
        throw new Error('No response body')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        
        if (done || controller.signal.aborted) {
          break
        }

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.content) {
                setStreamedContent(prev => prev + data.content)
              }
              
              if (data.completed) {
                setIsComplete(true)
                // Refresh the page to show the saved reflection
                router.refresh()
              }
              
              if (data.error) {
                throw new Error(data.error)
              }
            } catch (parseError) {
              const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parse error'
              console.warn('Failed to parse SSE data:', errorMessage)
            }
          }
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : 'Failed to generate reflection')
      }
    } finally {
      setIsStreaming(false)
      abortControllerRef.current = null
    }
  }

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setIsStreaming(false)
    }
  }

  return (
    <div className="space-y-4">
      {!isStreaming && !streamedContent && (
        <Button
          onClick={handleGenerate}
          className="flex items-center space-x-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Get AI Insight</span>
        </Button>
      )}
      
      {isStreaming && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Button
              onClick={handleStop}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <Square className="h-4 w-4" />
              <span>Stop</span>
            </Button>
            <span className="text-sm text-gray-600 flex items-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>AI is reflecting...</span>
            </span>
          </div>
          
          {streamedContent && (
            <Card style={{ backgroundColor: 'var(--ai-background)', borderColor: 'var(--ai-border)' }} className="border-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2" style={{ color: 'var(--ai-accent)' }}>
                  <Sparkles className="h-5 w-5" />
                  <span>AI Reflection</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="leading-relaxed font-medium" style={{ color: 'var(--ai-text)' }}>
                  {streamedContent}
                  {!isComplete && <span className="animate-pulse" style={{ color: 'var(--ai-accent)' }}>|</span>}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
      
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
          {error}
        </div>
      )}
      
      {!isStreaming && streamedContent && !error && (
        <div className="space-y-2">
          <Card style={{ backgroundColor: 'var(--ai-background)', borderColor: 'var(--ai-border)' }} className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2" style={{ color: 'var(--ai-accent)' }}>
                <Sparkles className="h-5 w-5" />
                <span>AI Reflection</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed font-medium" style={{ color: 'var(--ai-text)' }}>
                {streamedContent}
              </p>
              {isComplete && (
                <div className="mt-4 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ai-muted)' }}>
                  Reflection saved and ready to view
                </div>
              )}
            </CardContent>
          </Card>
          
          <Button
            onClick={handleGenerate}
            variant="outline"
            size="sm"
            className="flex items-center space-x-2 font-medium"
            style={{ 
              borderColor: 'var(--ai-border)', 
              color: 'var(--ai-accent)',
              backgroundColor: 'transparent'
            }}
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate New Reflection</span>
          </Button>
        </div>
      )}
    </div>
  )
}