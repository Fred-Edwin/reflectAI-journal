// src/app/journal/[id]/edit/page.tsx
import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { JournalEntryForm } from '@/components/journal/entry-form'
import { db } from '@/lib/db'
import { journalEntries } from '@/lib/schema'
import { eq, and } from 'drizzle-orm'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditEntryPage({ params }: Props) {
  const { id } = await params
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
  }

  try {
    // Fetch entry to edit
    const entries = await db
      .select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.id, id),
        eq(journalEntries.userId, user.id)
      ))

    const entry = entries[0]

    if (!entry) {
      notFound()
    }

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <Link href={`/journal/${id}`}>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Entry</span>
                </Button>
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">Edit Entry</h1>
              <div className="w-32" /> {/* Spacer for center alignment */}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Edit your entry
              </h2>
              <p className="text-gray-600">
                Make changes to your journal entry. Your changes will be saved when you click &quot;Update Entry&quot;.
              </p>
            </div>
            
            <JournalEntryForm 
              initialEntry={{
                id: entry.id,
                title: entry.title,
                content: entry.content,
                mood: entry.mood,
              }}
            />
          </div>
        </main>
      </div>
    )

  } catch (error) {
    console.error('Database error in edit entry page:', error)
    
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
}