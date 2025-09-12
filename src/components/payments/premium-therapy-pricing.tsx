'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PaymentButton } from './payment-button'
import { CheckCircle, Sparkles, Brain, MessageCircle, Clock, Shield } from 'lucide-react'

export function PremiumTherapyPricing() {
  const [selectedPlan, setSelectedPlan] = useState<'session' | 'monthly' | null>(null)
  const [hoveredPlan, setHoveredPlan] = useState<'session' | 'monthly' | null>(null)

  const pricingPlans = [
    {
      id: 'session',
      title: 'Pay Per Session',
      price: 300,
      currency: 'KES',
      description: 'Perfect for trying out premium therapy',
      features: [
        'Single AI therapy session',
        'Advanced therapeutic prompts',
        'Session transcript export',
        'Priority response times',
        '60-minute session duration',
      ],
      popular: false,
      buttonText: 'Start Single Session'
    },
    {
      id: 'monthly',
      title: 'Monthly Unlimited',
      price: 1500,
      currency: 'KES',
      description: 'Best value for regular therapy',
      features: [
        'Unlimited AI therapy sessions',
        'All therapy modalities (CBT, Mindfulness, etc.)',
        'Advanced session analytics',
        'Priority support',
        'Session history & insights',
        'Export all conversations',
        'Mobile app access (coming soon)',
      ],
      popular: true,
      buttonText: 'Go Premium'
    }
  ]

  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
      {pricingPlans.map((plan) => (
        <Card 
          key={plan.id}
          className={`relative transition-all duration-300 cursor-pointer ${
            selectedPlan === plan.id 
              ? 'border-primary shadow-xl scale-105 bg-gradient-to-b from-primary/10 to-background ring-2 ring-primary/50' 
              : hoveredPlan === plan.id
              ? 'border-primary/50 shadow-lg scale-102 bg-gradient-to-b from-primary/5 to-background'
              : plan.popular 
              ? 'border-primary shadow-lg scale-105 bg-gradient-to-b from-primary/5 to-background hover:shadow-xl hover:scale-106' 
              : 'border-border hover:border-primary/30 hover:shadow-md hover:scale-102'
          }`}
          onClick={() => setSelectedPlan(plan.id as 'session' | 'monthly')}
          onMouseEnter={() => setHoveredPlan(plan.id as 'session' | 'monthly')}
          onMouseLeave={() => setHoveredPlan(null)}
        >
          {plan.popular && (
            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
              Most Popular
            </Badge>
          )}
          
          {selectedPlan === plan.id && (
            <div className="absolute -top-2 -right-2">
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-primary-foreground" />
              </div>
            </div>
          )}
          
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center mb-2">
              <div className={`p-3 rounded-full ${
                plan.popular ? 'bg-primary/10' : 'bg-secondary'
              }`}>
                {plan.id === 'session' ? (
                  <MessageCircle className={`h-6 w-6 ${
                    plan.popular ? 'text-primary' : 'text-muted-foreground'
                  }`} />
                ) : (
                  <Brain className={`h-6 w-6 ${
                    plan.popular ? 'text-primary' : 'text-muted-foreground'
                  }`} />
                )}
              </div>
            </div>
            
            <CardTitle className="text-xl font-bold">{plan.title}</CardTitle>
            
            <div className="flex items-baseline justify-center space-x-1 mt-2">
              <span className="text-3xl font-bold text-foreground">
                KES {plan.price.toLocaleString()}
              </span>
              {plan.id === 'monthly' && (
                <span className="text-muted-foreground text-sm">/month</span>
              )}
            </div>
            
            <p className="text-sm text-muted-foreground mt-2">
              {plan.description}
            </p>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
            </div>
            
            <div className="pt-4">
              {selectedPlan === plan.id ? (
                <PaymentButton
                  amount={plan.price}
                  currency={plan.currency}
                  title={`${plan.title} - ReflectAI Premium`}
                  description={`Premium AI therapy - ${plan.title.toLowerCase()}`}
                  session_type="premium_therapy"
                />
              ) : (
                <Button
                  onClick={() => setSelectedPlan(plan.id as 'session' | 'monthly')}
                  variant="outline"
                  className="w-full border-2 border-dashed border-primary/30 text-primary hover:border-primary hover:bg-primary/5"
                  size="lg"
                >
                  Select {plan.title}
                </Button>
              )}
            </div>
            
            <div className="flex items-center justify-center space-x-2 text-xs text-muted-foreground pt-2">
              <Shield className="h-3 w-3" />
              <span>Secure payment via M-Pesa</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}