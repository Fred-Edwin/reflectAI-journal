'use client'

// src/components/journal/filterable-entry-list.tsx
import { useState } from 'react'
import { JournalSearch } from '@/components/dashboard/journal-search'
import { EntryCard } from './entry-card'
import { BookOpen } from 'lucide-react'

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
}

export function FilterableEntryList({ entries }: Props) {
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>(entries)

  return (
    <div>
      <JournalSearch 
        entries={entries} 
        onFilteredEntries={setFilteredEntries}
      />
      
      <div className="space-y-3">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <BookOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No entries found
            </h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Try adjusting your search terms or filters to find the entries you&apos;re looking for
            </p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  )
}