import { currentUser } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, MessageCircle, Clock, Brain, User, Bot, Calendar, Play } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { db } from '@/lib/db'
import { therapySessions, therapyMessages } from '@/lib/schema'
import { eq, and } from 'drizzle-orm'
import { ThemeToggle } from '@/components/ui/theme-toggle'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

interface Props {
  params: Promise<{ id: string }>
}

export default async function TherapySessionPage({ params }: Props) {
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

  // Fetch messages for this session
  const messages = await db
    .select()
    .from(therapyMessages)
    .where(and(
      eq(therapyMessages.sessionId, sessionId),
      eq(therapyMessages.userId, user.id)
    ))
    .orderBy(therapyMessages.createdAt)

  const sessionTypeNames = {
    general: 'General Therapy',
    cbt: 'CBT Session',
    mindfulness: 'Mindfulness Session',
    anxiety: 'Anxiety Support',
    depression: 'Depression Support'
  }

  const sessionTypeColors = {
    general: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    cbt: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
    mindfulness: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
    anxiety: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
    depression: 'bg-pink-100 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400'
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-6">
              <Link href="/therapy">
                <Button variant="ghost" className="flex items-center space-x-2 hover:bg-secondary">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Therapy</span>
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
                  <div className="flex items-center space-x-3 mt-1">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs font-medium ${sessionTypeColors[sessionData.sessionType as keyof typeof sessionTypeColors] || sessionTypeColors.general}`}
                    >
                      {sessionData.sessionType.toUpperCase()}
                    </Badge>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        sessionData.status === 'completed' 
                          ? 'border-green-200 text-green-700 dark:border-green-800 dark:text-green-400' 
                          : 'border-blue-200 text-blue-700 dark:border-blue-800 dark:text-blue-400'
                      }`}
                    >
                      {sessionData.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {sessionData.status === 'active' && (
                <Link href={`/therapy/continue/${sessionId}`}>
                  <Button className="flex items-center space-x-2">
                    <Play className="h-4 w-4" />
                    <span>Continue Session</span>
                  </Button>
                </Link>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Session Info Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Session Details */}
              <Card className="journal-card bg-card border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
                    <MessageCircle className="h-4 w-4 mr-2 text-primary" />
                    Session Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center text-sm">
                    <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-foreground font-medium">
                      {format(new Date(sessionData.startedAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm">
                    <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-foreground font-medium">
                      {sessionData.duration ? `${sessionData.duration} minutes` : 'In progress...'}
                    </span>
                  </div>

                  <div className="flex items-center text-sm">
                    <MessageCircle className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-foreground font-medium">
                      {messages.length} messages
                    </span>
                  </div>

                  <div className="pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Started {formatDistanceToNow(new Date(sessionData.startedAt), { addSuffix: true })}
                    </p>
                    {sessionData.endedAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Ended {formatDistanceToNow(new Date(sessionData.endedAt), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Session Summary */}
              {sessionData.summary && (
                <Card className="journal-card bg-card border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-sm font-semibold text-muted-foreground">
                      Session Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground leading-relaxed">
                      {sessionData.summary}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Conversation History */}
          <div className="lg:col-span-3">
            <Card className="journal-card bg-card border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-foreground flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2 text-primary" />
                  Conversation History
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {messages.length > 0 ? (
                  <div className="space-y-6 p-6">
                    {messages.map((message, index) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                          <div className="flex items-center space-x-2 mb-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              message.role === 'user' 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-secondary text-secondary-foreground'
                            }`}>
                              {message.role === 'user' ? (
                                <User className="h-4 w-4" />
                              ) : (
                                <Bot className="h-4 w-4" />
                              )}
                            </div>
                            <span className="text-xs font-medium text-muted-foreground">
                              {message.role === 'user' ? 'You' : 'AI Therapist'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(message.createdAt), 'h:mm a')}
                            </span>
                          </div>
                          
                          <div
                            className={`rounded-2xl px-4 py-3 shadow-sm ${
                              message.role === 'user'
                                ? 'bg-primary text-primary-foreground ml-10'
                                : 'bg-secondary text-secondary-foreground mr-10'
                            }`}
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                              {message.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MessageCircle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-foreground mb-1">No messages yet</h3>
                    <p className="text-muted-foreground text-sm">
                      This session hasn&apos;t started or has no recorded messages.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}