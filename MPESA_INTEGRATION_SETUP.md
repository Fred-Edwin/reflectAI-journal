# 🚀 M-Pesa Daraja API Integration Setup Guide

## ✅ Quick Setup for Testing (COMPLETED)

### Step 1: Get Daraja API Credentials (DONE)

1. ✅ **Registered at Safaricom Developer Portal**: https://developer.safaricom.co.ke/
2. ✅ **Created sandbox app** with M-Pesa Express (STK Push) access
3. ✅ **Obtained credentials**:
   - Consumer Key: `KxbONAWUYzrc1DAVMvALMwDGOmUF5GDF8qu0Oe3wDxKGrWxu`
   - Consumer Secret: `FcAXWdGlVAmCn4jrAhefLuJGC5ehAU726G8HazWAnvpvVky9MYyasV5EeFdQ4uOY`

### Step 2: Environment Variables (CONFIGURED)

✅ **Added to `.env.local` file:**

```bash
# M-Pesa Daraja API Integration
MPESA_CONSUMER_KEY=KxbONAWUYzrc1DAVMvALMwDGOmUF5GDF8qu0Oe3wDxKGrWxu
MPESA_CONSUMER_SECRET=FcAXWdGlVAmCn4jrAhefLuJGC5ehAU726G8HazWAnvpvVky9MYyasV5EeFdQ4uOY
MPESA_ENVIRONMENT=sandbox
MPESA_SHORTCODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
MPESA_CALLBACK_URL=http://localhost:3000/api/payments/webhook
MPESA_TIMEOUT_URL=http://localhost:3000/api/payments/timeout
```

### Step 3: Test the Integration

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to**: http://localhost:3002/therapy

3. **Click "Go Premium"** to see the pricing page

4. **Click "Pay via M-Pesa"** to test payment flow

## 🧪 Test Phone Numbers (Sandbox)

For testing M-Pesa payments, use these Flutterwave test numbers:

| Phone Number | Expected Result |
|--------------|----------------|
| `254701234567` | Success |
| `254701234568` | Insufficient funds |
| `254701234569` | Invalid PIN |
| `254701234570` | Transaction timeout |

## 💰 Test Amounts

- **KES 300** - Single therapy session
- **KES 1,500** - Monthly unlimited plan

## 📱 Testing Flow

### 1. Payment Initialization
- User clicks "Pay via M-Pesa"
- System calls `/api/payments/initialize`
- Redirects to Flutterwave payment page

### 2. M-Pesa Payment
- User enters phone number
- Receives M-Pesa prompt on phone
- Completes payment

### 3. Payment Callback
- Flutterwave redirects to `/payment/callback`
- Shows success/failure message
- User returns to therapy dashboard

### 4. Webhook Processing
- Flutterwave sends webhook to `/api/payments/webhook`
- System verifies and processes payment
- Updates user's premium status

## 🔍 Debugging & Logs

Check these areas when testing:

### Browser Console
- Payment button clicks
- API response data
- Redirect behavior

### Server Logs
- Payment initialization requests
- Webhook receipt and verification
- Database updates

### Example Log Output
```
Payment initialization request:
{
  amount: 300,
  currency: "KES",
  email: "user@example.com",
  phone_number: "254701234567"
}

Webhook received:
{
  event: "charge.completed",
  data: {
    status: "successful",
    tx_ref: "user123_1234567890_abc123",
    amount: 300
  }
}
```

## 🛠️ Implementation Details

### Payment Button Component
Located: `src/components/payments/payment-button.tsx`
- Handles payment initialization
- Shows loading states
- Manages error handling

### API Routes
- **Initialize**: `/api/payments/initialize`
- **Webhook**: `/api/payments/webhook`
- **Callback**: `/payment/callback`

### Pricing Plans
- **Pay Per Session**: KES 300
- **Monthly Unlimited**: KES 1,500

## 🔒 Security Features

✅ **Webhook Verification**: Hash-based signature validation
✅ **User Authentication**: Clerk-based user validation
✅ **Transaction Verification**: Double-check with Flutterwave API
✅ **Error Handling**: Graceful failure management

## 📊 Fee Structure (Test Environment)

| Plan | Amount | Flutterwave Fee | You Receive |
|------|--------|----------------|-------------|
| Session | KES 300 | KES 29 | KES 271 |
| Monthly | KES 1,500 | KES 46 | KES 1,454 |

## 🚀 Going Live

### Production Checklist
- [ ] Get live Flutterwave API keys
- [ ] Update environment variables
- [ ] Set up production webhook URL
- [ ] Test with real phone numbers
- [ ] Configure proper error monitoring

### Live Environment Variables
```bash
FLUTTERWAVE_PUBLIC_KEY="FLWPUBK-your-live-key"
FLUTTERWAVE_SECRET_KEY="FLWSECK-your-live-secret"
FLUTTERWAVE_HASH="your_production_hash"
```

## 📞 Support & Troubleshooting

### Common Issues

**Payment button doesn't work:**
- Check environment variables
- Verify user is logged in
- Check browser console for errors

**Webhook not received:**
- Verify webhook URL is accessible
- Check hash configuration
- Monitor server logs

**Payment fails:**
- Test with different phone numbers
- Check amount formatting
- Verify currency settings

### Flutterwave Support
- Documentation: https://developer.flutterwave.com
- Support: support@flutterwave.com
- Test Environment: https://ravesandboxapi.flutterwave.com

## 🎯 Next Steps

1. **Test the complete payment flow**
2. **Verify webhook processing**
3. **Check payment callback pages**
4. **Test error scenarios**
5. **Monitor transaction logs**

---

**Ready to test!** 🚀 Visit http://localhost:3002/therapy and click "Go Premium" to start testing M-Pesa payments.