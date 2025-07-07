# Fast Courier Settings API Documentation

This document describes the new API endpoints for managing Fast Courier plugin settings.

## Base URL
```
/wp-json/fast-courier/v1
```

## Authentication
All API requests require the `X-API-Key` header with a valid API key.

## Settings Endpoints

### 1. Get Settings
**GET** `/settings`

Retrieves the current settings values.

#### Response
```json
{
  "success": true,
  "data": {
    "phone_otp": 0,
    "order_limit": 86400
  }
}
```

#### Example
```bash
curl -X GET "https://your-site.com/wp-json/fast-courier/v1/settings" \
  -H "X-API-Key: your-api-key-here"
```

### 2. Save Settings
**POST** `/settings`

Updates one or both settings values.

#### Request Body
```json
{
  "phone_otp": 2,
  "order_limit": 3600
}
```

#### Parameters
- `phone_otp` (optional): Integer value (0, 1, 2, or 3)
- `order_limit` (optional): Integer value in seconds (0 or positive integer)

#### Response
```json
{
  "success": true,
  "data": {
    "phone_otp": 2,
    "order_limit": 3600
  }
}
```

#### Example
```bash
curl -X POST "https://your-site.com/wp-json/fast-courier/v1/settings" \
  -H "X-API-Key: your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_otp": 2,
    "order_limit": 3600
  }'
```

## Settings Values

### Phone OTP Setting
- **0**: Disabled
- **1**: Enabled for new orders
- **2**: Enabled for all orders
- **3**: Enabled with additional verification

### Order Limit Setting
- **Value**: Integer in seconds
- **Usage**: Can be used for per-day, per-minute, or any time-based order limiting
- **Examples**:
  - `86400` = 24 hours (per day limit)
  - `3600` = 1 hour (per hour limit)
  - `60` = 1 minute (per minute limit)
  - `0` = No limit

## Error Responses

### Validation Error
```json
{
  "code": "validation_error",
  "message": "Invalid phone OTP value. Must be 0, 1, 2, or 3.",
  "data": {
    "status": 400
  }
}
```

### No Changes Error
```json
{
  "code": "no_changes",
  "message": "No settings were provided to update",
  "data": {
    "status": 400
  }
}
```

### Invalid API Key
```json
{
  "code": "invalid_api_key",
  "message": "Invalid API key",
  "data": {
    "status": 401
  }
}
```

## Usage Examples

### JavaScript/Fetch
```javascript
// Get settings
const getSettings = async () => {
  const response = await fetch('/wp-json/fast-courier/v1/settings', {
    headers: {
      'X-API-Key': 'your-api-key-here'
    }
  });
  return response.json();
};

// Save settings
const saveSettings = async (phoneOtp, orderLimit) => {
  const response = await fetch('/wp-json/fast-courier/v1/settings', {
    method: 'POST',
    headers: {
      'X-API-Key': 'your-api-key-here',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      phone_otp: phoneOtp,
      order_limit: orderLimit
    })
  });
  return response.json();
};
```

### PHP/cURL
```php
// Get settings
function getSettings($api_key, $site_url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $site_url . '/wp-json/fast-courier/v1/settings');
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'X-API-Key: ' . $api_key
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $response = curl_exec($ch);
    curl_close($ch);
    return json_decode($response, true);
}

// Save settings
function saveSettings($api_key, $site_url, $phone_otp, $order_limit) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $site_url . '/wp-json/fast-courier/v1/settings');
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
        'phone_otp' => $phone_otp,
        'order_limit' => $order_limit
    ]));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'X-API-Key: ' . $api_key,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $response = curl_exec($ch);
    curl_close($ch);
    return json_decode($response, true);
}
``` 