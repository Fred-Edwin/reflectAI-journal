# 🧪 M-Pesa Daraja API Testing Guide

## 🚨 Important: Callback URL Issue

M-Pesa requires **publicly accessible URLs** for callbacks. Local URLs like `http://localhost:3002` won't work.

## 🛠️ Solution: Use ngrok for Local Testing

### Step 1: Install ngrok
```bash
# Download from https://ngrok.com/download
# OR install via npm
npm install -g ngrok
```

### Step 2: Start ngrok tunnel
```bash
# In a separate terminal, run:
ngrok http 3002
```

You'll get output like:
```
Session Status: online
Forwarding: https://abc123.ngrok.io -> http://localhost:3002
```

### Step 3: Update Environment Variables
Copy the ngrok URL and update your `.env.local`:

```env
# Replace with your ngrok URL
MPESA_CALLBACK_URL=https://abc123.ngrok.io/api/payments/webhook
MPESA_TIMEOUT_URL=https://abc123.ngrok.io/api/payments/timeout
```

### Step 4: Restart Development Server
```bash
npm run dev
```

## 🎯 Now You Can Test!

1. **Visit**: http://localhost:3002/therapy/premium
2. **Interactive Features**:
   - ✨ **Hover effects** on pricing cards
   - 🎯 **Click to select** a plan (shows selection indicator)
   - 💳 **Payment button** appears only on selected plan
   - 🔄 **Smooth animations** and transitions

3. **Test Payment Flow**:
   - Click on a pricing card to select it
   - Click "Pay via M-Pesa" 
   - Enter test phone: `254708374149`
   - Watch the STK Push process

## 📱 Test Phone Numbers
```
254708374149 - ✅ Success (recommended for testing)
254700000000 - ✅ Success  
254700000001 - ❌ Insufficient Balance
254700000002 - ❌ Invalid Account
254700000003 - ❌ Generic Error
```

## 🔄 Interactive Features Added

### Premium Page Enhancements:
1. **Plan Selection**: Click cards to select them
2. **Visual Feedback**: 
   - Hover animations
   - Selection indicators (checkmark icon)
   - Color changes and scaling effects
3. **Progressive Payment**: 
   - Shows "Select Plan" button initially
   - Reveals payment button only after selection
4. **Better Error Messages**: Clear descriptions of issues

## 🐛 Troubleshooting

### If payments still fail:
1. **Check ngrok is running**: `ngrok http 3002`
2. **Verify URL in .env.local**: Must be https://your-ngrok-url.ngrok.io
3. **Restart dev server**: After changing environment variables
4. **Check console**: For detailed error messages

### Common Errors:
- **Invalid CallBackURL**: Use ngrok URL
- **Authentication failed**: Check M-Pesa credentials  
- **Bad Request**: Verify phone number format (254...)

## 🚀 Production Deployment

For production, simply replace ngrok URLs with your actual domain:
```env
MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/webhook
MPESA_TIMEOUT_URL=https://yourdomain.com/api/payments/timeout
```

**Happy Testing!** 🎉