// src/app/journal/new/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'

export default function NewEntryLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Loading */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-6 w-24" />
            <div className="w-32" />
          </div>
        </div>
      </header>

      {/* Main Content Loading */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-sm border border-gray-200 p-8">
          {/* Header Text Loading */}
          <div className="mb-6">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-5 w-96" />
          </div>
          
          {/* Form Loading */}
          <div className="space-y-6">
            {/* Title Field */}
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-10 w-full" />
            </div>

            {/* Mood Selector */}
            <div>
              <Skeleton className="h-4 w-32 mb-3" />
              <div className="flex space-x-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="p-3 rounded-lg border-2 border-gray-200 bg-white">
                    <div className="text-center">
                      <Skeleton className="h-8 w-8 mx-auto mb-1" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Content Textarea */}
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <div className="border border-gray-300 rounded-lg p-3 min-h-[300px] bg-white">
                <div className="space-y-3">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton 
                      key={i} 
                      className={`h-4 ${i === 7 ? 'w-1/2' : 'w-full'}`} 
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          </div>

          {/* Action Buttons Loading */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-10 w-20" />
          </div>
        </Card>
      </main>
    </div>
  )
}