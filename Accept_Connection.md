# Accept Connection API Endpoint

## Overview
The Accept Connection endpoint allows external applications to verify and accept a connection to a store using the store's API key and URL.

## Endpoint
**POST** `/api/stores/[id]/accept-connection`

## Description
This endpoint verifies that a store exists with the provided ID, URL, and API key combination. It's typically used by external applications (like WooCommerce plugins) to establish a secure connection with the Fast Courier system.

## Authentication
No additional authentication required - the API key is provided in the request body.

## Request

### URL Parameters
- `id` (string, required): The store ID

### Request Body
```json
{
  "url": "string (required)",
  "apiKey": "string (required)"
}
```

### Example Request
```bash
curl -X POST "https://your-domain.com/api/stores/123/accept-connection" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://mystore.com",
    "apiKey": "sk_abc123def456ghi789"
  }'
```

## Response

### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "id": 123,
    "name": "My Store",
    "url": "https://mystore.com",
    "username": "mystore",
    "is_verified": true,
    "is_active": true,
    "api_key": "sk_abc123def456ghi789",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Error Responses

#### Invalid Store ID (400 Bad Request)
```json
{
  "success": false,
  "code": "STORE_INVALID_ID",
  "error": "Invalid store ID."
}
```

#### Missing API Key (400 Bad Request)
```json
{
  "success": false,
  "code": "STORE_API_KEY_REQUIRED",
  "error": "API key is required."
}
```

#### Store Not Found (400 Bad Request)
```json
{
  "success": false,
  "code": "STORE_NOT_FOUND",
  "error": "Store not found."
}
```

#### Server Error (500 Internal Server Error)
```json
{
  "success": false,
  "code": "STORE_CONNECTION_FAILED",
  "error": "Failed to connect to store."
}
```

## Use Cases

### WooCommerce Plugin Integration
This endpoint is commonly used by WooCommerce plugins to:
1. Verify the store's API credentials
2. Establish a secure connection
3. Confirm the store is active and verified

### External Application Authentication
External applications can use this endpoint to:
1. Validate store credentials before making API calls
2. Check if the store is still active
3. Verify the connection is still valid

## Implementation Notes

### Security
- The endpoint validates the combination of store ID, URL, and API key
- Only active and verified stores can establish connections
- API keys are validated against the stored values

### Error Handling
- Invalid store IDs return a 400 error
- Missing API keys are rejected with a 400 error
- Non-existent stores or invalid credentials return a 400 error
- Server errors return a 500 error with appropriate messaging

### Response Codes
- `STORE_INVALID_ID`: The provided store ID is not a valid number
- `STORE_API_KEY_REQUIRED`: The API key is missing from the request
- `STORE_NOT_FOUND`: No store found with the provided ID, URL, and API key combination
- `STORE_CONNECTION_FAILED`: Internal server error during connection verification

## Example Integration

### JavaScript/Node.js
```javascript
async function acceptConnection(storeId, url, apiKey) {
  try {
    const response = await fetch(`/api/stores/${storeId}/accept-connection`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: url,
        apiKey: apiKey
      })
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('Connection accepted:', data.data);
      return data.data;
    } else {
      console.error('Connection failed:', data.error);
      throw new Error(data.error);
    }
  } catch (error) {
    console.error('Request failed:', error);
    throw error;
  }
}
```

### PHP
```php
function acceptConnection($storeId, $url, $apiKey) {
    $endpoint = "https://your-domain.com/api/stores/{$storeId}/accept-connection";
    
    $data = [
        'url' => $url,
        'apiKey' => $apiKey
    ];
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $endpoint);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200) {
        $result = json_decode($response, true);
        if ($result['success']) {
            return $result['data'];
        }
    }
    
    throw new Exception('Connection failed: ' . $response);
}
```

## Related Endpoints
- `GET /api/stores/[id]` - Get store information
- `POST /api/stores/[id]/regenerate-key` - Regenerate API key
- `POST /api/stores/[id]/verify-api-key` - Verify API key
