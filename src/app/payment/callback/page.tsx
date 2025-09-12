import { Suspense } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, Loader2, Smartphone } from 'lucide-react'
import Link from 'next/link'

// Ensure we use Node.js runtime for API calls
export const runtime = 'nodejs'

interface Props {
  searchParams: Promise<{
    status?: string
    checkoutRequestId?: string
    receipt?: string
  }>
}

function PaymentResult({ searchParams }: { searchParams: { status?: string, checkoutRequestId?: string, receipt?: string } }) {
  const { status, checkoutRequestId, receipt } = searchParams

  const isSuccess = status === 'success'
  const isFailed = status === 'failed'
  const isPending = status === 'pending'
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {isSuccess && (
            <>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <CardTitle className="text-green-600">Payment Successful!</CardTitle>
            </>
          )}
          {isFailed && (
            <>
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <CardTitle className="text-red-600">Payment Failed</CardTitle>
            </>
          )}
          {isPending && (
            <>
              <Smartphone className="w-16 h-16 text-orange-500 mx-auto mb-4" />
              <CardTitle className="text-orange-600">Payment Pending</CardTitle>
            </>
          )}
          {!isSuccess && !isFailed && !isPending && (
            <>
              <Loader2 className="w-16 h-16 animate-spin text-blue-500 mx-auto mb-4" />
              <CardTitle className="text-blue-600">Processing Payment</CardTitle>
            </>
          )}
        </CardHeader>
        
        <CardContent className="text-center space-y-4">
          {isSuccess && (
            <div>
              <p className="text-muted-foreground mb-2">
                Your M-Pesa payment has been processed successfully. You now have access to premium therapy features!
              </p>
              {receipt && (
                <p className="text-xs text-muted-foreground">
                  M-Pesa Receipt: {receipt}
                </p>
              )}
            </div>
          )}
          
          {isFailed && (
            <div>
              <p className="text-muted-foreground mb-2">
                Your M-Pesa payment could not be completed. This could be due to insufficient funds, cancelled payment, or network issues.
              </p>
              <p className="text-xs text-muted-foreground">
                Please try again or contact M-Pesa customer support if the issue persists.
              </p>
            </div>
          )}
          
          {isPending && (
            <div>
              <p className="text-muted-foreground mb-2">
                Your payment is still being processed. Check your phone for any M-Pesa prompts.
              </p>
              <p className="text-xs text-muted-foreground">
                This page will automatically update when the payment is complete.
              </p>
            </div>
          )}
          
          {!isSuccess && !isFailed && !isPending && (
            <div>
              <p className="text-muted-foreground mb-2">
                Please wait while we process your payment...
              </p>
              <p className="text-xs text-muted-foreground">
                This may take a few moments.
              </p>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            {isSuccess ? (
              <Link href="/therapy" className="flex-1">
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  Start Therapy Session
                </Button>
              </Link>
            ) : (
              <Link href="/therapy" className="flex-1">
                <Button variant="outline" className="w-full">
                  Try Again
                </Button>
              </Link>
            )}
            
            <Link href="/dashboard" className="flex-1">
              <Button variant="secondary" className="w-full">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default async function PaymentCallbackPage({ searchParams }: Props) {
  const params = await searchParams
  
  return (
    <Suspense 
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <PaymentResult searchParams={params} />
    </Suspense>
  )
}