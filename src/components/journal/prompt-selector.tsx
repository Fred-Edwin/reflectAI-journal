'use client'

// src/components/journal/prompt-selector.tsx
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Lightbulb, RefreshCw, Sparkles, X } from 'lucide-react'
import { 
  JOURNAL_PROMPTS, 
  PROMPT_CATEGORIES, 
  getRandomPrompt, 
  getPromptsByCategory,
  type JournalPrompt 
} from '@/lib/prompts'

interface Props {
  onSelectPrompt: (prompt: string) => void
  onClose: () => void
}

export function PromptSelector({ onSelectPrompt, onClose }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof PROMPT_CATEGORIES | null>(null)
  const [currentPrompt, setCurrentPrompt] = useState<JournalPrompt | null>(null)

  const handleCategorySelect = (category: keyof typeof PROMPT_CATEGORIES) => {
    setSelectedCategory(category)
    const randomPrompt = getRandomPrompt(category)
    setCurrentPrompt(randomPrompt)
  }

  const handleRandomPrompt = () => {
    const randomPrompt = selectedCategory 
      ? getRandomPrompt(selectedCategory)
      : getRandomPrompt()
    setCurrentPrompt(randomPrompt)
  }

  const handleUsePrompt = () => {
    if (currentPrompt) {
      onSelectPrompt(currentPrompt.prompt)
    }
  }

  const handleStartFresh = () => {
    setSelectedCategory(null)
    setCurrentPrompt(null)
  }

  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center space-x-2 text-blue-800">
            <Lightbulb className="h-5 w-5" />
            <span>Writing Prompts</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {!selectedCategory && !currentPrompt ? (
          // Category Selection
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Choose a category to get inspired, or get a random prompt:
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {Object.entries(PROMPT_CATEGORIES).map(([key, category]) => (
                <Button
                  key={key}
                  variant="outline"
                  onClick={() => handleCategorySelect(key as keyof typeof PROMPT_CATEGORIES)}
                  className="h-auto p-4 text-left justify-start hover:bg-blue-50"
                >
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-lg">{category.icon}</span>
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <p className="text-xs text-gray-600">{category.description}</p>
                  </div>
                </Button>
              ))}
            </div>
            
            <div className="text-center">
              <Button
                onClick={handleRandomPrompt}
                className="flex items-center space-x-2"
              >
                <Sparkles className="h-4 w-4" />
                <span>Surprise Me</span>
              </Button>
            </div>
          </div>
        ) : (
          // Prompt Display
          <div className="space-y-4">
            {selectedCategory && (
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <span>{PROMPT_CATEGORIES[selectedCategory].icon}</span>
                  <span>{PROMPT_CATEGORIES[selectedCategory].name}</span>
                </Badge>
                <Button
                  variant="ghost" 
                  size="sm"
                  onClick={handleStartFresh}
                  className="text-sm"
                >
                  Change Category
                </Button>
              </div>
            )}
            
            {currentPrompt && (
              <div className="bg-white border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2 leading-relaxed">
                  {currentPrompt.prompt}
                </h3>
                {currentPrompt.description && (
                  <p className="text-sm text-gray-600 mb-4">
                    {currentPrompt.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRandomPrompt}
                    className="flex items-center space-x-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Different Prompt</span>
                  </Button>
                  
                  <Button
                    onClick={handleUsePrompt}
                    className="flex items-center space-x-2"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>Use This Prompt</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}