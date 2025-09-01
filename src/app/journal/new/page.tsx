// src/app/journal/new/page.tsx
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { JournalEntryForm } from '@/components/journal/entry-form'
import { ThemeToggle } from '@/components/ui/theme-toggle'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

export default async function NewEntryPage() {
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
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
              <h1 className="text-xl font-semibold text-foreground">New Entry</h1>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-card rounded-xl shadow-sm border border-border p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              What's on your mind?
            </h2>
            <p className="text-muted-foreground">
              Take a moment to reflect on your thoughts, feelings, or experiences.
            </p>
          </div>
          
          <JournalEntryForm />
        </div>
      </main>
    </div>
  )
}