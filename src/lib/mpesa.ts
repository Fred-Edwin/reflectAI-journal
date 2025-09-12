import axios from 'axios'
import moment from 'moment'

interface MPesaConfig {
  consumerKey: string
  consumerSecret: string
  environment: 'sandbox' | 'production'
  shortcode: string
  passkey: string
  callbackUrl: string
  timeoutUrl: string
}

interface STKPushPayload {
  BusinessShortCode: string
  Password: string
  Timestamp: string
  TransactionType: string
  Amount: string
  PartyA: string
  PartyB: string
  PhoneNumber: string
  CallBackURL: string
  AccountReference: string
  TransactionDesc: string
}

interface STKPushResponse {
  MerchantRequestID: string
  CheckoutRequestID: string
  ResponseCode: string
  ResponseDescription: string
  CustomerMessage: string
}

export class MPesaService {
  private config: MPesaConfig
  private baseUrl: string

  constructor() {
    this.config = {
      consumerKey: process.env.MPESA_CONSUMER_KEY!,
      consumerSecret: process.env.MPESA_CONSUMER_SECRET!,
      environment: (process.env.MPESA_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox',
      shortcode: process.env.MPESA_SHORTCODE!,
      passkey: process.env.MPESA_PASSKEY!,
      callbackUrl: process.env.MPESA_CALLBACK_URL!,
      timeoutUrl: process.env.MPESA_TIMEOUT_URL!,
    }

    this.baseUrl = this.config.environment === 'sandbox' 
      ? 'https://sandbox.safaricom.co.ke' 
      : 'https://api.safaricom.co.ke'
  }

  private async generateAccessToken(): Promise<string> {
    const auth = Buffer.from(`${this.config.consumerKey}:${this.config.consumerSecret}`).toString('base64')
    
    console.log('Generating access token with config:', {
      baseUrl: this.baseUrl,
      consumerKey: this.config.consumerKey ? `${this.config.consumerKey.substring(0, 10)}...` : 'MISSING',
      environment: this.config.environment
    })
    
    try {
      const response = await axios.get(`${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 second timeout
      })

      console.log('Access token generated successfully')
      return response.data.access_token
    } catch (error: any) {
      const errorDetails = error.response?.data || error.message
      console.error('Error generating access token:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: errorDetails,
        url: `${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`
      })
      
      if (error.response?.status === 403) {
        throw new Error('Invalid M-Pesa credentials. Please check your Consumer Key and Secret.')
      } else if (error.response?.status === 429) {
        throw new Error('Too many requests. Please wait a moment before trying again.')
      } else {
        throw new Error(`Failed to generate access token: ${error.response?.status || 'Network error'}`)
      }
    }
  }

  private generatePassword(): string {
    const timestamp = moment().format('YYYYMMDDHHmmss')
    const password = Buffer.from(this.config.shortcode + this.config.passkey + timestamp).toString('base64')
    return password
  }

  private generateTimestamp(): string {
    return moment().format('YYYYMMDDHHmmss')
  }

  private formatPhoneNumber(phoneNumber: string): string {
    // Remove any non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '')
    
    // Handle different formats
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1)
    } else if (cleaned.startsWith('254')) {
      // Already in correct format
    } else if (cleaned.startsWith('+254')) {
      cleaned = cleaned.substring(1)
    } else {
      // Assume it's a local number and add 254
      cleaned = '254' + cleaned
    }
    
    return cleaned
  }

  async initiateSTKPush(
    phoneNumber: string, 
    amount: number, 
    accountReference: string, 
    transactionDesc: string
  ): Promise<STKPushResponse> {
    try {
      const accessToken = await this.generateAccessToken()
      const timestamp = this.generateTimestamp()
      const password = this.generatePassword()
      const formattedPhone = this.formatPhoneNumber(phoneNumber)

      const payload: STKPushPayload = {
        BusinessShortCode: this.config.shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount.toString(),
        PartyA: formattedPhone,
        PartyB: this.config.shortcode,
        PhoneNumber: formattedPhone,
        CallBackURL: this.config.callbackUrl,
        AccountReference: accountReference,
        TransactionDesc: transactionDesc,
      }

      console.log('STK Push payload:', payload)

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpush/v1/processrequest`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      )

      console.log('STK Push response:', response.data)
      return response.data
    } catch (error: any) {
      const errorData = error.response?.data || error.message
      console.error('STK Push error:', errorData)
      
      // More descriptive error messages
      if (errorData?.errorMessage?.includes('Invalid CallBackURL')) {
        throw new Error('Callback URL must be publicly accessible. Please use ngrok or deploy to test payments.')
      } else if (errorData?.errorMessage?.includes('Invalid access token')) {
        throw new Error('Authentication failed. Please check your M-Pesa credentials.')
      } else if (errorData?.errorMessage?.includes('Bad Request')) {
        throw new Error(`M-Pesa API Error: ${errorData.errorMessage || 'Invalid request parameters'}`)
      } else {
        throw new Error('Failed to initiate STK Push. Please try again.')
      }
    }
  }

  async querySTKPushStatus(checkoutRequestId: string): Promise<any> {
    try {
      console.log('Querying STK Push status for:', checkoutRequestId)
      
      const accessToken = await this.generateAccessToken()
      const timestamp = this.generateTimestamp()
      const password = this.generatePassword()

      const payload = {
        BusinessShortCode: this.config.shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpushquery/v1/query`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000, // 30 second timeout
        }
      )

      console.log('STK Push query response:', response.data)
      return response.data
    } catch (error: any) {
      const errorDetails = error.response?.data || error.message
      console.error('STK Push query error:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: errorDetails,
        checkoutRequestId
      })
      
      // Handle specific error cases
      if (error.response?.status === 403) {
        throw new Error('Authentication failed for status query')
      } else if (error.response?.status === 429 || errorDetails?.detail?.errorcode?.includes('ratelimit')) {
        throw new Error('Rate limited - too many status checks')
      } else if (typeof errorDetails === 'string' && errorDetails.includes('Incapsula')) {
        throw new Error('Request blocked by security filter')
      } else {
        throw new Error('Failed to query payment status')
      }
    }
  }
}

export const mpesaService = new MPesaService()