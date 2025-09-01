'use client'

// src/components/dashboard/dashboard-header.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, PenTool } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'
import { ThemeToggle } from '@/components/ui/theme-toggle'

interface Props {
  userFirstName?: string | null
}

export function DashboardHeader({ userFirstName }: Props) {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex justify-between items-center py-5">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <PenTool className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground tracking-tight">
                  ReflectAI Journal
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                  Welcome back, {userFirstName || 'Edwinfred'}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Link href="/journal/new">
              <Button className="flex items-center space-x-2 bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-4">
                <Plus className="h-4 w-4" />
                <span>New Entry</span>
              </Button>
            </Link>
            <ThemeToggle />
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </div>
    </header>
  )
}