import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { mpesaService } from '@/lib/mpesa'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { checkoutRequestId } = await request.json()

    if (!checkoutRequestId) {
      return NextResponse.json(
        { error: 'CheckoutRequestID is required' },
        { status: 400 }
      )
    }

    console.log('Querying STK Push status for:', checkoutRequestId)

    const statusResponse = await mpesaService.querySTKPushStatus(checkoutRequestId)

    return NextResponse.json({
      status: 'success',
      data: statusResponse
    })

  } catch (error: any) {
    console.error('Status check error:', error)
    return NextResponse.json(
      { error: 'Failed to check payment status', details: error.message },
      { status: 500 }
    )
  }
}