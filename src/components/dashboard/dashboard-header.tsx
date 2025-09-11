'use client'

// src/components/dashboard/dashboard-header.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, PenTool, Brain } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'
import { ThemeToggle } from '@/components/ui/theme-toggle'

interface Props {
  userFirstName?: string | null
}

export function DashboardHeader({ userFirstName }: Props) {
  const pathname = usePathname()
  const isTherapyMode = pathname?.startsWith('/therapy')

  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                {isTherapyMode ? (
                  <Brain className="h-6 w-6 text-primary" />
                ) : (
                  <PenTool className="h-6 w-6 text-primary" />
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">
                  ReflectAI {isTherapyMode ? 'Therapy' : 'Journal'}
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                  Welcome back, {userFirstName || 'Edwinfred'}
                </p>
              </div>
            </div>
            
            {/* Mode Toggle */}
            <div className="hidden sm:flex items-center space-x-2 bg-secondary/50 rounded-lg p-1">
              <Link href="/dashboard">
                <Button
                  variant={!isTherapyMode ? "default" : "ghost"}
                  size="sm"
                  className={`flex items-center space-x-2 ${
                    !isTherapyMode ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
                  }`}
                >
                  <PenTool className="h-4 w-4" />
                  <span>Journal</span>
                </Button>
              </Link>
              <Link href="/therapy">
                <Button
                  variant={isTherapyMode ? "default" : "ghost"}
                  size="sm"
                  className={`flex items-center space-x-2 ${
                    isTherapyMode ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
                  }`}
                >
                  <Brain className="h-4 w-4" />
                  <span>Therapy</span>
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                    NEW
                  </Badge>
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </div>
    </header>
  )
}