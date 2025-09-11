// src/app/dashboard/page.tsx
import Link from 'next/link'
import { Suspense } from 'react'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FilterableEntryList } from '@/components/journal/filterable-entry-list'
import { getJournalEntries } from '@/lib/actions'
import { DashboardStats } from '@/components/dashboard/stats'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { Plus } from 'lucide-react'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

export default async function DashboardPage() {
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
  }

  // Get journal entries for filtering
  const entries = await getJournalEntries(1, 20)

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userFirstName={user.firstName} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Stats Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <Suspense fallback={<div className="animate-pulse bg-card rounded-lg h-32 shadow-sm" />}>
                <DashboardStats />
              </Suspense>
            </div>
          </div>

          {/* Journal Entries */}
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {/* Header Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-foreground tracking-tight">Your Journal</h2>
                  <p className="text-muted-foreground font-medium">Track your thoughts and insights</p>
                </div>
                <Link href="/journal/new">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6">
                    <Plus className="h-4 w-4 mr-2" />
                    New Entry
                  </Button>
                </Link>
              </div>
              
              {/* Entries Content */}
              <Card className="journal-card bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <FilterableEntryList entries={entries} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}