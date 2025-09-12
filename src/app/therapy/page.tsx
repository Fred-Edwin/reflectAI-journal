// src/app/therapy/page.tsx
import Link from 'next/link'
import { Suspense } from 'react'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { getTherapySessions, getTherapyStats } from '@/lib/actions'
import { Plus, MessageCircle, Clock, Brain, TrendingUp, Shield } from 'lucide-react'

// Ensure we use Node.js runtime for Clerk compatibility
export const runtime = 'nodejs'

export default async function TherapyDashboardPage() {
  const user = await currentUser()
  
  if (!user) {
    redirect('/sign-in')
  }

  // Fetch real data
  const [therapyStats, recentSessions] = await Promise.all([
    getTherapyStats(),
    getTherapySessions(1, 5)
  ])

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userFirstName={user.firstName} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Stats Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-4">
              {/* Session Stats */}
              <Card className="journal-card bg-card border-border shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
                    <MessageCircle className="h-4 w-4 mr-2 text-primary" />
                    Total Sessions
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-2xl font-bold text-foreground">
                    {therapyStats.totalSessions}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">
                    CONVERSATIONS COMPLETED
                  </p>
                </CardContent>
              </Card>

              {/* Weekly Progress */}
              <Card className="journal-card bg-card border-border shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2 text-green-600" />
                    Weekly Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-2xl font-bold text-green-600">
                    {therapyStats.weekSessions}/{therapyStats.weeklyGoal}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">
                    SESSIONS THIS WEEK
                  </p>
                  <div className="mt-3 w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min((therapyStats.weekSessions / therapyStats.weeklyGoal) * 100, 100)}%` }}
                    ></div>
                  </div>
                </CardContent>
              </Card>

              {/* Privacy Notice */}
              <Card className="journal-card bg-card border-border shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
                    <Shield className="h-4 w-4 mr-2 text-blue-600" />
                    Privacy & Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-card-foreground leading-snug font-medium">
                    Your therapy conversations are encrypted and completely private. 
                    Only you have access to your session history.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Therapy Content */}
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {/* Header Section */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-foreground tracking-tight">AI Therapy Sessions</h2>
                  <p className="text-muted-foreground font-medium">Professional-grade AI therapy conversations</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Link href="/therapy/premium">
                    <Button variant="outline" className="border-orange-200 text-orange-600 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-400 dark:hover:bg-orange-900/20 font-semibold px-6">
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Go Premium
                    </Button>
                  </Link>
                  <Link href="/therapy/new">
                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6">
                      <Plus className="h-4 w-4 mr-2" />
                      New Session
                    </Button>
                  </Link>
                </div>
              </div>
              
              {/* Session Types */}
              <div className="grid md:grid-cols-3 gap-6">
                <Link href="/therapy/new?type=general" className="group">
                  <Card className="journal-card bg-card border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full group-hover:border-blue-200 dark:group-hover:border-blue-800">
                    <CardContent className="p-8 text-center h-full flex flex-col justify-between">
                      <div>
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                          <MessageCircle className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2">General Therapy</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">Open conversation about any topic with personalized therapeutic guidance</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Most Popular</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/therapy/new?type=cbt" className="group">
                  <Card className="journal-card bg-card border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full group-hover:border-green-200 dark:group-hover:border-green-800">
                    <CardContent className="p-8 text-center h-full flex flex-col justify-between">
                      <div>
                        <div className="w-16 h-16 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                          <Brain className="h-8 w-8 text-green-600 dark:text-green-400" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors mb-2">CBT Session</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">Cognitive behavioral therapy techniques for thought pattern analysis</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Evidence-Based</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/therapy/new?type=mindfulness" className="group">
                  <Card className="journal-card bg-card border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full group-hover:border-purple-200 dark:group-hover:border-purple-800">
                    <CardContent className="p-8 text-center h-full flex flex-col justify-between">
                      <div>
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                          <Clock className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mb-2">Mindfulness</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">Meditation and awareness practices for present-moment clarity</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Stress Relief</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {/* Recent Sessions */}
              <Card className="journal-card bg-card border-border shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-foreground flex items-center">
                    <MessageCircle className="h-5 w-5 mr-2 text-primary" />
                    Recent Sessions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recentSessions.length > 0 ? (
                    recentSessions.map((session) => {
                      const sessionTypeColors = {
                        general: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
                        cbt: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
                        mindfulness: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
                        anxiety: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
                        depression: 'bg-pink-100 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400'
                      }
                      
                      return (
                        <Link key={session.id} href={`/therapy/${session.id}`} className="block group">
                          <div className="p-5 border border-border rounded-xl hover:bg-secondary/30 hover:border-primary/20 transition-all duration-200 cursor-pointer">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className="font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                                  {session.title || `${session.sessionType.charAt(0).toUpperCase() + session.sessionType.slice(1)} Session`}
                                </h4>
                                <div className="flex items-center space-x-3">
                                  <Badge 
                                    variant="secondary" 
                                    className={`text-xs font-medium px-2 py-1 ${sessionTypeColors[session.sessionType as keyof typeof sessionTypeColors] || sessionTypeColors.general}`}
                                  >
                                    {session.sessionType.toUpperCase()}
                                  </Badge>
                                  {session.duration && (
                                    <div className="flex items-center text-xs text-muted-foreground">
                                      <Clock className="h-3 w-3 mr-1" />
                                      {session.duration} minutes
                                    </div>
                                  )}
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs ${
                                      session.status === 'completed' 
                                        ? 'border-green-200 text-green-700 dark:border-green-800 dark:text-green-400' 
                                        : 'border-blue-200 text-blue-700 dark:border-blue-800 dark:text-blue-400'
                                    }`}
                                  >
                                    {session.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="text-xs text-muted-foreground font-medium">
                                {new Date(session.createdAt).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  year: new Date(session.createdAt).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                                })}
                              </div>
                            </div>
                            {session.summary && (
                              <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                                {session.summary}
                              </p>
                            )}
                          </div>
                        </Link>
                      )
                    })
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <MessageCircle className="h-8 w-8 text-primary/50" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground mb-2">No sessions yet</h3>
                      <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto leading-relaxed">
                        Start your first AI therapy conversation. Choose from our specialized therapy approaches.
                      </p>
                      <Link href="/therapy/new">
                        <Button size="lg" className="font-semibold px-8">
                          <Plus className="h-4 w-4 mr-2" />
                          Begin Session
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}