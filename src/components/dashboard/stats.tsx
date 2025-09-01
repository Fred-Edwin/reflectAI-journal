// src/components/dashboard/stats.tsx
import { getUserStats } from '@/lib/actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, TrendingUp, Target, Lightbulb } from 'lucide-react'

export async function DashboardStats() {
  const stats = await getUserStats()

  return (
    <div className="space-y-4">
      {/* Total Entries */}
      <Card className="journal-card bg-card border-border shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
            <BookOpen className="h-4 w-4 mr-2 text-primary" />
            Total Entries
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-2xl font-bold text-foreground">
            {stats.totalEntries}
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-medium">
            {stats.totalEntries === 1 ? 'ENTRY WRITTEN' : 'ENTRIES WRITTEN'}
          </p>
        </CardContent>
      </Card>

      {/* Current Streak */}
      <Card className="journal-card bg-card border-border shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
            <TrendingUp className="h-4 w-4 mr-2 text-green-600" />
            Writing Streak
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-2xl font-bold text-green-600">
            {stats.currentStreak}
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-medium">
            {stats.currentStreak === 1 ? 'DAY' : 'DAYS'} CONSECUTIVE
          </p>
          {stats.currentStreak >= 7 && (
            <div className="mt-2 px-2 py-1 bg-green-100 dark:bg-green-900/20 rounded text-xs text-green-700 dark:text-green-400 font-semibold">
              MOMENTUM BUILDING
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <Card className="journal-card bg-card border-border shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground flex items-center">
            <Target className="h-4 w-4 mr-2 text-blue-600" />
            Focus Area
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-card-foreground leading-snug font-medium">
            {stats.totalEntries === 0 
              ? "Start with 5-minute daily reflection sessions to build momentum."
              : stats.currentStreak === 0
              ? "Restart your writing routine with micro-sessions to regain consistency."
              : stats.currentStreak < 7
              ? "Maintain daily consistency to unlock deeper insights and patterns."
              : "Excellent consistency! Consider expanding into strategic goal reflection."
            }
          </p>
        </CardContent>
      </Card>
    </div>
  )
}