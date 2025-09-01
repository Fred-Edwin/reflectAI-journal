'use client'

// src/components/journal/ai-insight-button.tsx
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generateAIReflection } from '@/lib/actions'
import { Sparkles, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Props {
  entryId: string
}

export function AIInsightButton({ entryId }: Props) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)
    
    try {
      await generateAIReflection(entryId)
      // Refresh the page to show the new reflection
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate reflection')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-4">
      <Button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="flex items-center space-x-2"
      >
        {isGenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        <span>
          {isGenerating ? 'Generating Insight...' : 'Get AI Insight'}
        </span>
      </Button>
      
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
          {error}
        </div>
      )}
    </div>
  )
}