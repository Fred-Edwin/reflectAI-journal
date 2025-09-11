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
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-6">
              <Link href="/dashboard">
                <Button variant="ghost" className="flex items-center space-x-2 hover:bg-secondary">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Dashboard</span>
                </Button>
              </Link>
              <div className="h-6 w-px bg-border"></div>
              <div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">New Entry</h1>
                <p className="text-sm text-muted-foreground font-medium">Create your journal entry</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="bg-gradient-to-r from-primary/5 to-primary/10 p-8 border-b border-border">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold text-foreground mb-3 tracking-tight">
                  What&apos;s on your mind?
                </h2>
                <p className="text-muted-foreground font-medium leading-relaxed">
                  Take a moment to reflect on your thoughts, feelings, or experiences. Your insights matter.
                </p>
              </div>
            </div>
            
            <div className="p-8">
              <JournalEntryForm />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}