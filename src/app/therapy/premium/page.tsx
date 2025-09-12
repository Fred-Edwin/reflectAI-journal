'use client'

import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Brain, Sparkles, MessageCircle } from 'lucide-react'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { PremiumTherapyPricing } from '@/components/payments/premium-therapy-pricing'

export default function PremiumTherapyPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  
  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in')
    }
  }, [user, isLoaded, router])

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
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
                <div className="p-2 bg-gradient-to-r from-orange-500/10 to-primary/10 rounded-lg">
                  <Sparkles className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground tracking-tight">
                    Premium AI Therapy
                  </h1>
                  <p className="text-sm text-muted-foreground font-medium">
                    Unlock advanced therapeutic features
                  </p>
                </div>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gradient-to-r from-orange-500/20 to-primary/20 rounded-2xl">
              <Brain className="h-12 w-12 text-orange-500" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Unlock Premium AI Therapy
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Experience professional-grade AI therapy with advanced features, unlimited sessions, 
            and personalized therapeutic approaches designed for your mental wellness journey.
          </p>
        </div>

        {/* Benefits Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center p-6">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Unlimited Sessions</h3>
            <p className="text-sm text-muted-foreground">
              No limits on therapy conversations. Talk as much as you need for your mental wellness.
            </p>
          </Card>

          <Card className="text-center p-6">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Brain className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Advanced AI Models</h3>
            <p className="text-sm text-muted-foreground">
              Access to the most sophisticated AI therapy models with deeper insights and understanding.
            </p>
          </Card>

          <Card className="text-center p-6">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Premium Features</h3>
            <p className="text-sm text-muted-foreground">
              Export transcripts, advanced analytics, priority support, and exclusive therapeutic tools.
            </p>
          </Card>
        </div>

        {/* Pricing Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">
            Choose Your Premium Plan
          </h2>
          
          <PremiumTherapyPricing />
        </div>

        {/* FAQ/Support */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Have Questions?
          </h3>
          <p className="text-muted-foreground mb-6">
            Our premium therapy features are designed to provide you with the best possible 
            mental wellness support. Contact us if you need help choosing the right plan.
          </p>
          <Button variant="outline">
            Contact Support
          </Button>
        </div>
      </main>
    </div>
  )
}