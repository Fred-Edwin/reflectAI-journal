import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { mpesaService } from '@/lib/mpesa'

export const runtime = 'nodejs'

interface PaymentRequest {
  amount: number
  phone_number: string
  title: string
  description: string
  session_type?: string
  session_id?: string
}

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: PaymentRequest = await request.json()
    
    const {
      amount,
      phone_number,
      title,
      description,
      session_type,
      session_id
    } = body

    // Validate required fields
    if (!amount || !phone_number) {
      return NextResponse.json(
        { error: 'Missing required fields: amount, phone_number' },
        { status: 400 }
      )
    }

    // Validate amount
    if (amount < 1 || amount > 70000) {
      return NextResponse.json(
        { error: 'Amount must be between 1 and 70,000 KES' },
        { status: 400 }
      )
    }

    // Generate unique account reference
    const accountReference = `${user.id}_${Date.now()}`
    const transactionDesc = description || title || 'ReflectAI Premium Payment'

    console.log('Initiating M-Pesa STK Push:', {
      phone_number,
      amount,
      accountReference,
      transactionDesc
    })

    // Initiate STK Push
    const stkResponse = await mpesaService.initiateSTKPush(
      phone_number,
      amount,
      accountReference,
      transactionDesc
    )

    // Check if STK push was successful
    if (stkResponse.ResponseCode === '0') {
      return NextResponse.json({
        status: 'success',
        message: stkResponse.CustomerMessage || 'STK Push sent successfully',
        data: {
          checkoutRequestId: stkResponse.CheckoutRequestID,
          merchantRequestId: stkResponse.MerchantRequestID,
          accountReference,
        },
      })
    } else {
      console.error('STK Push failed:', stkResponse)
      return NextResponse.json(
        { 
          error: stkResponse.ResponseDescription || 'Failed to initiate payment',
          code: stkResponse.ResponseCode 
        },
        { status: 400 }
      )
    }

  } catch (error: any) {
    console.error('Payment initialization error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}