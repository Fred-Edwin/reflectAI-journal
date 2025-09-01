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
      <main className="max-w-full mx-auto px-6 sm:px-8 lg:px-12 py-6">
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Stats Sidebar */}
          <div className="lg:col-span-1">
            <Suspense fallback={<div className="animate-pulse bg-card rounded-lg h-32 shadow-sm" />}>
              <DashboardStats />
            </Suspense>
          </div>

          {/* Journal Entries */}
          <div className="lg:col-span-4">
            <Card className="journal-card bg-card border-border shadow-md">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between text-foreground text-xl">
                  <span>Journal Entries</span>
                  <Link href="/journal/new">
                    <Button variant="outline" size="sm" className="border-border hover:bg-secondary">
                      <Plus className="h-4 w-4 mr-2" />
                      Write
                    </Button>
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <FilterableEntryList entries={entries} />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}