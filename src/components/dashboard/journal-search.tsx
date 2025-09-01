'use client'

// src/components/dashboard/journal-search.tsx
import { useState, useMemo, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// Note: Will implement basic select dropdowns with native elements for now
import { Search, Filter, X, Calendar, Sparkles } from 'lucide-react'
import { MOOD_EMOJIS, MOOD_LABELS } from '@/lib/constants'

interface JournalEntry {
  id: string
  title: string | null
  content: string
  mood: number | null
  characterCount: number
  createdAt: Date | null
  aiReflection?: string | null
}

interface Props {
  entries: JournalEntry[]
  onFilteredEntries: (entries: JournalEntry[]) => void
}

export function JournalSearch({ entries, onFilteredEntries }: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [moodFilter, setMoodFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('all')
  const [aiFilter, setAiFilter] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)

  const filteredEntries = useMemo(() => {
    let filtered = entries

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(entry => 
        entry.title?.toLowerCase().includes(query) ||
        entry.content.toLowerCase().includes(query)
      )
    }

    // Mood filter
    if (moodFilter !== 'all') {
      filtered = filtered.filter(entry => {
        if (moodFilter === 'none') {
          return !entry.mood
        }
        return entry.mood === parseInt(moodFilter) as 1 | 2 | 3 | 4 | 5
      })
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date()
      filtered = filtered.filter(entry => {
        if (!entry.createdAt) return false
        const entryDate = new Date(entry.createdAt)
        
        switch (dateFilter) {
          case 'today':
            return entryDate.toDateString() === now.toDateString()
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            return entryDate >= weekAgo
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            return entryDate >= monthAgo
          default:
            return true
        }
      })
    }

    // AI reflection filter
    if (aiFilter !== 'all') {
      filtered = filtered.filter(entry => {
        if (aiFilter === 'with') {
          return !!entry.aiReflection
        }
        if (aiFilter === 'without') {
          return !entry.aiReflection
        }
        return true
      })
    }

    return filtered
  }, [entries, searchQuery, moodFilter, dateFilter, aiFilter])

  // Update parent component when filters change
  useEffect(() => {
    onFilteredEntries(filteredEntries)
  }, [filteredEntries, onFilteredEntries])

  const clearFilters = () => {
    setSearchQuery('')
    setMoodFilter('all')
    setDateFilter('all')
    setAiFilter('all')
  }

  const activeFiltersCount = [
    moodFilter !== 'all',
    dateFilter !== 'all', 
    aiFilter !== 'all',
    searchQuery.trim() !== ''
  ].filter(Boolean).length

  return (
    <Card className="mb-4 journal-card bg-card border-border shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center space-x-2 text-foreground font-semibold">
            <Search className="h-5 w-5 text-primary" />
            <span>Search & Filter</span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 border-border hover:bg-secondary font-medium"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-2 bg-primary text-primary-foreground font-semibold">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search entries by title or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-input border-border focus:border-ring"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-2 h-6 w-6 p-0 hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            {/* Mood Filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Mood
              </label>
              <select 
                value={moodFilter} 
                onChange={(e) => setMoodFilter(e.target.value)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Any mood</option>
                <option value="none">No mood</option>
                {Object.entries(MOOD_EMOJIS).map(([value, emoji]) => (
                  <option key={value} value={value}>
                    {emoji} {MOOD_LABELS[parseInt(value) as keyof typeof MOOD_LABELS]}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                <Calendar className="h-4 w-4 inline mr-1" />
                Date Range
              </label>
              <select 
                value={dateFilter} 
                onChange={(e) => setDateFilter(e.target.value)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Any time</option>
                <option value="today">Today</option>
                <option value="week">Past week</option>
                <option value="month">Past month</option>
              </select>
            </div>

            {/* AI Reflection Filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                <Sparkles className="h-4 w-4 inline mr-1" />
                AI Reflections
              </label>
              <select 
                value={aiFilter} 
                onChange={(e) => setAiFilter(e.target.value)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Any</option>
                <option value="with">With AI reflection</option>
                <option value="without">Without AI reflection</option>
              </select>
            </div>
          </div>
        )}

        {/* Results Summary & Clear */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-muted-foreground">
            {filteredEntries.length} of {entries.length} entries
            {searchQuery && ` matching "${searchQuery}"`}
          </span>
          
          {activeFiltersCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="flex items-center space-x-1 border-border hover:bg-secondary"
            >
              <X className="h-4 w-4" />
              <span>Clear</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}