// src/components/journal/entry-list.tsx
import { getJournalEntries } from '@/lib/actions'
import { EntryCard } from './entry-card'
import { PenTool } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export async function JournalEntryList() {
  const entries = await getJournalEntries(1, 10)

  if (entries.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <PenTool className="h-16 w-16 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No entries yet
        </h3>
        <p className="text-gray-600 mb-6">
          Start your reflection journey by writing your first entry.
        </p>
        <Link href="/journal/new">
          <Button>Write Your First Entry</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  )
}