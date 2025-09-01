'use client'

// src/app/journal/[id]/error.tsx
import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function EntryError({ error, reset }: Props) {
  useEffect(() => {
    // Log error to console for debugging
    console.error('Entry page error:', error)
  }, [error])

  const isConnectionError = error.message.includes('timeout') || 
                           error.message.includes('fetch failed') ||
                           error.message.includes('Connect Timeout Error')

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-900">
            {isConnectionError ? 'Connection Problem' : 'Something Went Wrong'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            {isConnectionError 
              ? "We're having trouble connecting to the database. This is usually temporary."
              : "There was an error loading your journal entry. Please try again."
            }
          </p>
          
          {isConnectionError && (
            <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
              <p className="font-medium mb-1">Possible solutions:</p>
              <ul className="text-left space-y-1">
                <li>• Check your internet connection</li>
                <li>• Wait a moment and try again</li>
                <li>• Refresh the page</li>
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button onClick={reset} className="flex items-center justify-center">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full flex items-center justify-center">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>

          {process.env.NODE_ENV === 'development' && (
            <details className="mt-4 text-left">
              <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                Debug Information
              </summary>
              <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto text-left">
                {error.message}
                {error.digest && `\nDigest: ${error.digest}`}
              </pre>
            </details>
          )}
        </CardContent>
      </Card>
    </div>
  )
}