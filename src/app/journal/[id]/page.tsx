
// src/app/journal/[id]/page.tsx
import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Calendar, Sparkles, Edit, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { db } from '@/lib/db'
import { journalEntries, aiReflections } from '@/lib/schema'
import { eq, and } from 'drizzle-orm'
import { MOOD_EMOJIS, MOOD_LABELS } from '@/lib/constants'
import { StreamingAIInsight } from '@/components/journal/streaming-ai-insight'
import { DeleteEntryDialog } from '@/components/journal/delete-entry-dialog'
import { ThemeToggle } from '@/components/ui/theme-toggle'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EntryDetailPage({ params }: Props) {
  const { id } = await params
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
  }

  let entry, reflection

  try {
    // Fetch entry with AI reflection
    const entries = await db
      .select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.id, id),
        eq(journalEntries.userId, user.id)
      ))

    entry = entries[0]

    if (!entry) {
      notFound()
    }

    // Get AI reflection if exists
    const reflections = await db
      .select()
      .from(aiReflections)
      .where(eq(aiReflections.entryId, entry.id))

    reflection = reflections[0]

  } catch (error) {
    console.error('Database error in entry detail page:', error)
    
    // If it's a connection timeout, show a more user-friendly error
    if (error instanceof Error && (
      error.message.includes('timeout') || 
      error.message.includes('fetch failed') ||
      error.message.includes('Connect Timeout Error')
    )) {
      throw new Error('Database connection timeout. Please try refreshing the page.')
    }
    
    // Re-throw other errors
    throw error
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link href="/dashboard">
              <Button variant="ghost" className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </Button>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Link href={`/journal/${entry.id}/edit`}>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    <Edit className="h-4 w-4" />
                    <span>Edit</span>
                  </Button>
                </Link>
                <DeleteEntryDialog 
                  entryId={entry.id} 
                  entryTitle={entry.title}
                >
                  <Button variant="outline" size="sm" className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </Button>
                </DeleteEntryDialog>
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{format(entry.createdAt ? new Date(entry.createdAt) : new Date(), 'PPpp')}</span>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Entry Content */}
          <Card className="journal-card bg-card border-border shadow-md">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  {entry.title && (
                    <CardTitle className="text-2xl font-bold text-foreground mb-2">
                      {entry.title}
                    </CardTitle>
                  )}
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
                        <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-medium">
                          {MOOD_LABELS[entry.mood as keyof typeof MOOD_LABELS]}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className="text-xs font-medium">
                  {entry.characterCount} characters
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-gray max-w-none dark:prose-invert">
                <p className="text-card-foreground leading-relaxed whitespace-pre-wrap font-medium">
                  {entry.content}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* AI Reflection Section */}
          {reflection ? (
            <Card 
              className="journal-card shadow-md border-2 border-l-4" 
              style={{ 
                backgroundColor: 'var(--ai-background)', 
                borderColor: 'var(--ai-border)',
                borderLeftColor: 'var(--ai-accent)'
              }}
            >
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2" style={{ color: 'var(--ai-accent)' }}>
                  <Sparkles className="h-5 w-5" />
                  <span>AI Reflection</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="leading-relaxed font-medium" style={{ color: 'var(--ai-text)' }}>
                  {reflection.reflectionText}
                </p>
                <div className="mt-4 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ai-muted)' }}>
                  Generated {format(reflection.createdAt ? new Date(reflection.createdAt) : new Date(), 'PPp')}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed journal-card" style={{ borderColor: 'var(--ai-border)' }}>
              <CardContent className="text-center py-8">
                <Sparkles className="h-12 w-12 mx-auto mb-4" style={{ color: 'var(--ai-accent)' }} />
                <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--ai-accent)' }}>
                  Get AI Insight
                </h3>
                <p className="text-muted-foreground mb-6 font-medium">
                  Let AI provide thoughtful reflection on your entry
                </p>
                <StreamingAIInsight entryId={entry.id} />
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}