import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

interface MPesaCallbackData {
  Body: {
    stkCallback: {
      MerchantRequestID: string
      CheckoutRequestID: string
      ResultCode: number
      ResultDesc: string
      CallbackMetadata?: {
        Item: Array<{
          Name: string
          Value: any
        }>
      }
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: MPesaCallbackData = await request.json()
    
    console.log('M-Pesa callback received:', JSON.stringify(body, null, 2))

    const { stkCallback } = body.Body
    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback

    // ResultCode 0 = Success, anything else is failure
    if (ResultCode === 0) {
      // Extract payment details from callback metadata
      const metadata = CallbackMetadata?.Item || []
      const paymentData = metadata.reduce((acc, item) => {
        acc[item.Name] = item.Value
        return acc
      }, {} as any)

      const {
        Amount,
        MpesaReceiptNumber,
        Balance,
        TransactionDate,
        PhoneNumber
      } = paymentData

      console.log('Payment successful:', {
        MerchantRequestID,
        CheckoutRequestID,
        Amount,
        MpesaReceiptNumber,
        TransactionDate,
        PhoneNumber
      })

      // TODO: Update user's premium status in database
      // TODO: Unlock premium features based on CheckoutRequestID
      // TODO: Send confirmation email/SMS
      
      // For now, just log the successful payment
      console.log(`M-Pesa payment completed: ${Amount} KES, Receipt: ${MpesaReceiptNumber}`)

      return NextResponse.json({
        ResultCode: 0,
        ResultDesc: 'Payment processed successfully'
      })

    } else {
      // Payment failed
      console.log('Payment failed:', {
        MerchantRequestID,
        CheckoutRequestID,
        ResultCode,
        ResultDesc
      })

      // TODO: Handle failed payment - notify user, update records
      
      return NextResponse.json({
        ResultCode: 0,
        ResultDesc: 'Payment failure acknowledged'
      })
    }

  } catch (error: any) {
    console.error('M-Pesa callback processing error:', error)
    return NextResponse.json({
      ResultCode: 1,
      ResultDesc: 'Internal server error'
    })
  }
}

// Handle timeout callbacks
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('M-Pesa timeout received:', body)

    // TODO: Handle timeout - notify user, clean up pending transactions

    return NextResponse.json({
      ResultCode: 0,
      ResultDesc: 'Timeout processed successfully'
    })

  } catch (error: any) {
    console.error('M-Pesa timeout processing error:', error)
    return NextResponse.json({
      ResultCode: 1,
      ResultDesc: 'Timeout processing failed'
    })
  }
}