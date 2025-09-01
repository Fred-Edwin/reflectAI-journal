// src/app/journal/[id]/loading.tsx
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export default function EntryDetailLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Loading */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Skeleton className="h-10 w-44" />
            <div className="flex items-center space-x-4">
              <Skeleton className="h-5 w-40" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Loading */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Entry Content Loading */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Title */}
                  <Skeleton className="h-8 w-3/4 mb-3" />
                  
                  {/* Mood and metadata */}
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Skeleton className="h-8 w-8 rounded" />
                      <Skeleton className="h-5 w-16" />
                    </div>
                  </div>
                </div>
                <Skeleton className="h-5 w-24" />
              </div>
            </CardHeader>
            <CardContent>
              {/* Content paragraphs */}
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <Skeleton 
                    key={i} 
                    className={`h-4 ${
                      i === 0 ? 'w-full' : 
                      i === 1 ? 'w-full' : 
                      i === 2 ? 'w-5/6' : 
                      i === 3 ? 'w-full' : 
                      i === 4 ? 'w-4/5' : 
                      'w-1/2'
                    }`} 
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Reflection Loading */}
          <Card className="border-dashed border-gray-300">
            <CardContent className="text-center py-8">
              <Skeleton className="h-12 w-12 mx-auto mb-4 rounded" />
              <Skeleton className="h-6 w-32 mx-auto mb-2" />
              <Skeleton className="h-5 w-64 mx-auto mb-6" />
              <Skeleton className="h-10 w-36 mx-auto" />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}