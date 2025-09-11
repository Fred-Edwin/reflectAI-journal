import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Brain } from 'lucide-react'
import { db } from '@/lib/db'
import { therapySessions } from '@/lib/schema'
import { eq, and } from 'drizzle-orm'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { TherapyContinueInterface } from '@/components/therapy/therapy-continue-interface'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ContinueTherapySessionPage({ params }: Props) {
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
  }

  const { id: sessionId } = await params

  // Fetch session details
  const session = await db
    .select()
    .from(therapySessions)
    .where(and(
      eq(therapySessions.id, sessionId),
      eq(therapySessions.userId, user.id)
    ))
    .limit(1)

  if (session.length === 0) {
    notFound()
  }

  const sessionData = session[0]

  // Only allow continuing active sessions
  if (sessionData.status !== 'active') {
    redirect(`/therapy/${sessionId}`)
  }

  const sessionTypeNames = {
    general: 'General Therapy',
    cbt: 'CBT Session',
    mindfulness: 'Mindfulness Session',
    anxiety: 'Anxiety Support',
    depression: 'Depression Support'
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-6">
              <Link href={`/therapy/${sessionId}`}>
                <Button variant="ghost" className="flex items-center space-x-2 hover:bg-secondary">
                  <ArrowLeft className="h-4 w-4" />
                  <span>View Session</span>
                </Button>
              </Link>
              <div className="h-6 w-px bg-border"></div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Brain className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground tracking-tight">
                    {sessionData.title || sessionTypeNames[sessionData.sessionType as keyof typeof sessionTypeNames]}
                  </h1>
                  <p className="text-sm text-muted-foreground font-medium">Continue AI Therapy Session</p>
                </div>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Chat Interface */}
      <main className="flex-1 flex flex-col">
        <TherapyContinueInterface sessionId={sessionId} sessionType={sessionData.sessionType} />
      </main>
    </div>
  )
}