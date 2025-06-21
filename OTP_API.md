# OTP API Documentation

## Overview
The OTP (One-Time Password) API provides secure phone verification functionality for stores. All endpoints require store-specific authentication using API keys.

## Authentication
All OTP endpoints require:
- **Store ID** in the URL path: `/api/stores/{storeId}/otp/...`
- **API Key** in the request header: `X-API-Key: your_store_api_key`

## Endpoints

### 1. Send OTP
**POST** `/api/stores/{storeId}/otp/send`

Sends a 6-digit OTP code to the specified phone number.

#### Headers
```
Content-Type: application/json
X-API-Key: your_store_api_key
```

#### Request Body
```json
{
  "phone": "01912345678",
  "purpose": "verification"
}
```

#### Response
```json
{
  "success": true,
  "message": "OTP sent successfully to +8801912345678",
  "expiresAt": "2024-01-01T00:05:00.000Z"
}
```

#### Error Responses
```json
{
  "success": false,
  "message": "API Key is required in X-API-Key header",
  "error": "MISSING_API_KEY"
}
```

```json
{
  "success": false,
  "message": "Invalid API Key",
  "error": "INVALID_API_KEY"
}
```

```json
{
  "success": false,
  "message": "Store ID mismatch",
  "error": "STORE_ID_MISMATCH"
}
```

### 2. Verify OTP
**POST** `/api/stores/{storeId}/otp/verify`

Verifies the 6-digit OTP code sent to the phone number.

#### Headers
```
Content-Type: application/json
X-API-Key: your_store_api_key
```

#### Request Body
```json
{
  "phone": "01912345678",
  "code": "123456",
  "purpose": "verification"
}
```

#### Response
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "isValid": true
}
```

#### Error Responses
```json
{
  "success": false,
  "message": "Invalid or expired OTP",
  "error": "OTP_NOT_FOUND",
  "isValid": false
}
```

```json
{
  "success": false,
  "message": "Invalid OTP. 2 attempts remaining.",
  "error": "INVALID_CODE",
  "isValid": false
}
```

### 3. Check OTP Status
**POST** `/api/stores/{storeId}/otp/status`

Checks the rate limiting status for sending OTPs to a phone number.

#### Headers
```
Content-Type: application/json
X-API-Key: your_store_api_key
```

#### Request Body
```json
{
  "phone": "01912345678",
  "purpose": "verification"
}
```

#### Response
```json
{
  "success": true,
  "data": {
    "canSend": true,
    "timeRemaining": 0,
    "lastSentAt": null
  }
}
```

## Features

### Phone Number Formatting
The API automatically formats phone numbers for SMS sending:
- `01912345678` → `+8801912345678`
- `8801912345678` → `+8801912345678`
- `+8801912345678` → `+8801912345678` (unchanged)

### Rate Limiting
- **10 seconds** between OTP requests for the same phone number and purpose
- Prevents spam and abuse

### OTP Security
- **6-digit** random codes
- **5 minutes** expiration time
- **3 maximum attempts** before OTP is invalidated
- **One-time use** - OTP becomes invalid after successful verification

### Store Association
- All OTPs are associated with the specific store
- Store ID must match the API key's store
- Prevents cross-store OTP usage

## Error Codes

| Error Code | Description | HTTP Status |
|------------|-------------|-------------|
| `MISSING_API_KEY` | API key not provided in headers | 401 |
| `INVALID_API_KEY` | API key is invalid or expired | 401 |
| `INVALID_STORE_ID` | Store ID in URL is not a valid number | 400 |
| `STORE_ID_MISMATCH` | Store ID doesn't match API key's store | 403 |
| `RATE_LIMITED` | Too many OTP requests (wait 10 seconds) | 429 |
| `OTP_NOT_FOUND` | OTP doesn't exist or has expired | 400 |
| `INVALID_CODE` | Wrong OTP code entered | 400 |
| `MAX_ATTEMPTS_REACHED` | Too many failed attempts | 400 |
| `SMS_SEND_FAILED` | Failed to send SMS | 500 |

## Example Usage

### cURL Example
```bash
# Send OTP
curl -X POST http://localhost:3000/api/stores/1/otp/send \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your_store_api_key" \
  -d '{"phone":"01912345678","purpose":"verification"}'

# Verify OTP
curl -X POST http://localhost:3000/api/stores/1/otp/verify \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your_store_api_key" \
  -d '{"phone":"01912345678","code":"123456","purpose":"verification"}'
```

### JavaScript Example
```javascript
// Send OTP
const sendOTP = async (phone, apiKey, storeId) => {
  const response = await fetch(`/api/stores/${storeId}/otp/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey
    },
    body: JSON.stringify({
      phone: phone,
      purpose: 'verification'
    })
  });
  
  return await response.json();
};

// Verify OTP
const verifyOTP = async (phone, code, apiKey, storeId) => {
  const response = await fetch(`/api/stores/${storeId}/otp/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey
    },
    body: JSON.stringify({
      phone: phone,
      code: code,
      purpose: 'verification'
    })
  });
  
  return await response.json();
};
```

## Testing
Use the test page at `/test-otp` to test the OTP functionality with a test API key. 