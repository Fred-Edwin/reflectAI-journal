'use client'

// src/components/journal/entry-form.tsx
import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createJournalEntry, updateJournalEntry } from '@/lib/actions'
import { MOOD_COLORS, MOOD_LABELS, MOOD_DESCRIPTIONS } from '@/lib/constants'
import { Save, Sparkles, Loader2, Lightbulb } from 'lucide-react'
import { PromptSelector } from './prompt-selector'

const MAX_CHARACTERS = 2500

interface Props {
  initialEntry?: {
    id: string
    title?: string | null
    content: string
    mood?: number | null
  }
}

export function JournalEntryForm({ initialEntry }: Props) {
  const [title, setTitle] = useState(initialEntry?.title || '')
  const [content, setContent] = useState(initialEntry?.content || '')
  const [mood, setMood] = useState<number | null>(initialEntry?.mood || null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [entryId, setEntryId] = useState<string | null>(initialEntry?.id || null)
  const [showPrompts, setShowPrompts] = useState(false)
  
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const isEditMode = !!initialEntry

  const characterCount = content.length
  const isOverLimit = characterCount > MAX_CHARACTERS
  const charactersRemaining = MAX_CHARACTERS - characterCount

  // Track unsaved changes
  useEffect(() => {
    if (isEditMode) {
      const hasChanged = title !== (initialEntry?.title || '') ||
                        content !== (initialEntry?.content || '') ||
                        mood !== (initialEntry?.mood || null)
      setHasUnsavedChanges(hasChanged)
    } else {
      setHasUnsavedChanges(content.length > 0 || title.length > 0 || mood !== null)
    }
  }, [title, content, mood, isEditMode, initialEntry])

  const handleSave = () => {
    if (isOverLimit || content.length < 10) return

    startTransition(async () => {
      try {
        const formData = new FormData()
        formData.append('title', title)
        formData.append('content', content)
        if (mood) formData.append('mood', mood.toString())
        
        if (isEditMode && entryId) {
          formData.append('entryId', entryId)
          const result = await updateJournalEntry(formData)
          if (result.success) {
            setLastSaved(new Date())
            setHasUnsavedChanges(false)
          }
        } else {
          const result = await createJournalEntry(formData)
          if (result.success) {
            setEntryId(result.entryId)
            setLastSaved(new Date())
            setHasUnsavedChanges(false)
            // Redirect to the entry page after creation
            router.push(`/journal/${result.entryId}`)
          }
        }
      } catch (error) {
        console.error('Save failed:', error)
      }
    })
  }

  const handleFinish = () => {
    if (isEditMode && entryId) {
      router.push(`/journal/${entryId}`)
    } else {
      router.push('/dashboard')
    }
  }

  const handlePromptSelect = (promptText: string) => {
    // Add the prompt as a starting point for the content
    const newContent = content 
      ? `${content}\n\n${promptText}\n\n`
      : `${promptText}\n\n`
    setContent(newContent)
    setShowPrompts(false)
  }

  return (
    <div className="space-y-8">
      {/* Entry Form */}
      <div className="space-y-8">
        {/* Title */}
        <div>
          <Label htmlFor="title" className="text-sm font-medium text-foreground">
            Title (optional)
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your entry a title..."
            className="mt-2"
            maxLength={200}
          />
        </div>

        {/* Mood Selector */}
        <div>
          <Label className="text-sm font-medium text-foreground mb-4 block">
            How are you feeling today? (optional)
          </Label>
          <div className="grid grid-cols-5 gap-3">
            {Object.entries(MOOD_COLORS).map(([value, colorClass]) => {
              const numValue = parseInt(value)
              const isSelected = mood === numValue
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMood(isSelected ? null : numValue)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                    isSelected 
                      ? 'border-primary bg-primary/10 dark:bg-primary/20 shadow-md' 
                      : 'border-border bg-card hover:border-primary/50 hover:shadow-sm'
                  }`}
                >
                  <div className="text-center space-y-3">
                    <div className={`w-6 h-6 rounded-full ${colorClass} mx-auto shadow-sm`}></div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-foreground uppercase tracking-wide">
                        {MOOD_LABELS[numValue as keyof typeof MOOD_LABELS]}
                      </div>
                      <div className="text-xs text-muted-foreground font-medium">
                        {MOOD_DESCRIPTIONS[numValue as keyof typeof MOOD_DESCRIPTIONS]}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Prompt Selector */}
        {!isEditMode && !showPrompts && content.length < 50 && (
          <div className="text-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPrompts(true)}
              className="flex items-center space-x-2"
            >
              <Lightbulb className="h-4 w-4" />
              <span>Need inspiration? Try a writing prompt</span>
            </Button>
          </div>
        )}
        
        {showPrompts && (
          <PromptSelector 
            onSelectPrompt={handlePromptSelect}
            onClose={() => setShowPrompts(false)}
          />
        )}

        {/* Content */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="content" className="text-sm font-medium text-foreground">
              Your thoughts
            </Label>
            {!isEditMode && !showPrompts && content.length >= 50 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowPrompts(true)}
                className="text-xs flex items-center space-x-1"
              >
                <Lightbulb className="h-3 w-3" />
                <span>Add prompt</span>
              </Button>
            )}
          </div>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What happened today? How are you feeling? What's on your mind?

You can write about anything - your day, your thoughts, your goals, or just stream of consciousness..."
            className="mt-2 min-h-[300px] resize-none"
            maxLength={MAX_CHARACTERS + 100} // Allow slight overage for better UX
          />
          <div className="flex justify-between items-center mt-2">
            <div className={`text-sm font-medium ${isOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
              {isOverLimit ? (
                <>⚠️ {Math.abs(charactersRemaining)} characters over limit</>
              ) : (
                <>{charactersRemaining} characters remaining</>
              )}
            </div>
            <div className="text-sm">
              {lastSaved && (
                <span className="text-green-600 dark:text-green-400 font-medium">
                  ✓ Saved {formatDistanceToNow(lastSaved, { addSuffix: true })}
                </span>
              )}
              {hasUnsavedChanges && !isPending && (
                <span className="text-amber-600 dark:text-amber-400 ml-2 font-medium">
                  • Unsaved changes
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-border">
        <Button
          onClick={handleSave}
          disabled={isPending || isOverLimit || content.length < 10}
          className="flex items-center space-x-2"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{isEditMode ? 'Update Entry' : 'Save Entry'}</span>
        </Button>

        <Button
          onClick={handleFinish}
          variant="outline"
          disabled={isPending}
        >
          {isEditMode ? 'Back to Entry' : 'Cancel'}
        </Button>

        {hasUnsavedChanges && (
          <p className="text-sm text-amber-600 dark:text-amber-400 flex items-center sm:ml-auto font-medium">
            You have unsaved changes
          </p>
        )}
      </div>
    </div>
  )
}

// Import for date formatting
import { formatDistanceToNow } from 'date-fns'
