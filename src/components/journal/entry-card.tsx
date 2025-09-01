'use client'

// src/components/journal/entry-card.tsx
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MOOD_EMOJIS, MOOD_LABELS } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'
import { MoreVertical, Edit, Trash2 } from 'lucide-react'
import { DeleteEntryDialog } from './delete-entry-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'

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
  entry: JournalEntry
}

export function EntryCard({ entry }: Props) {
  return (
    <Card className="journal-card bg-card border-border shadow-md group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {entry.mood && (
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  entry.mood === 1 ? 'bg-red-500' :
                  entry.mood === 2 ? 'bg-orange-500' :
                  entry.mood === 3 ? 'bg-yellow-500' :
                  entry.mood === 4 ? 'bg-green-500' :
                  'bg-blue-500'
                }`} />
                <Badge variant="secondary" className="text-xs bg-secondary text-secondary-foreground font-medium px-2 py-1">
                  {MOOD_LABELS[entry.mood as keyof typeof MOOD_LABELS]}
                </Badge>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-muted-foreground font-medium">
              {formatDistanceToNow(entry.createdAt ? new Date(entry.createdAt) : new Date(), { addSuffix: true })}
            </span>
            
            {/* Actions Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-secondary">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border">
                <DropdownMenuItem asChild>
                  <Link href={`/journal/${entry.id}`} className="flex items-center cursor-pointer">
                    <Edit className="h-4 w-4 mr-2" />
                    View & Edit
                  </Link>
                </DropdownMenuItem>
                <DeleteEntryDialog entryId={entry.id} entryTitle={entry.title}>
                  <DropdownMenuItem 
                    onSelect={(e) => e.preventDefault()}
                    className="flex items-center cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/10"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DeleteEntryDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {/* Clickable content area */}
        <Link href={`/journal/${entry.id}`} className="block">
          {entry.title && (
            <h3 className="font-bold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors text-lg">
              {entry.title}
            </h3>
          )}
          
          <p className="text-card-foreground line-clamp-3 mb-4 leading-relaxed font-medium">
            {entry.content}
          </p>
          
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium uppercase tracking-wide">
              {entry.characterCount} CHARACTERS
            </span>
            {entry.aiReflection && (
              <Badge 
                variant="outline" 
                className="font-semibold"
                style={{ 
                  color: 'var(--ai-accent)', 
                  borderColor: 'var(--ai-border)',
                  backgroundColor: 'var(--ai-background)'
                }}
              >
                AI INSIGHT
              </Badge>
            )}
          </div>
        </Link>
      </CardContent>
    </Card>
  )
}