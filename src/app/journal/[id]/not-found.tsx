// src/app/journal/[id]/not-found.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FileX, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md">
        <FileX className="h-16 w-16 text-gray-400 mx-auto" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Entry Not Found
          </h1>
          <p className="text-gray-600">
            The journal entry you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
          </p>
        </div>
        <Link href="/dashboard">
          <Button className="flex items-center space-x-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Button>
        </Link>
      </div>
    </div>
  )
}