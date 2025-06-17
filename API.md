# Fast Courier API Documentation

## Overview
Fast Courier provides a RESTful API for managing stores and orders. The API uses JSON for request and response bodies.

## Base URL
```
https://api.fastcourier.com/v1
```

## Authentication
Two types of authentication are supported:

1. **Store API Key**
   - Required for store-specific operations
   - Pass in header: `X-API-Key: your_api_key`

2. **User Authentication**
   - Required for user-specific operations
   - Uses JWT tokens
   - Pass in header: `Authorization: Bearer your_token`

## API Endpoints

### Store Management

#### 1. Register New Site
```http
POST /stores/register
Content-Type: application/json

{
  "url": "https://example.com",
  "name": "Example Store",
  "username": "store_admin"
}
```

Success Response:
```json
{
  "id": 123,
  "url": "https://example.com",
  "name": "Example Store",
  "username": "store_admin",
  "is_verified": false,
  "created_at": "2024-03-20T10:00:00Z"
}
```

Error Response:
```json
{
  "error": {
    "code": "STORE_EXISTS",
    "message": "You have already registered a store. Please contact support to add more stores."
  }
}
```

Common Error Codes:
- `STORE_EXISTS`: User has already registered a store
- `INVALID_URL`: The provided URL is invalid
- `STORE_NOT_FOUND`: Store doesn't exist
- `STORE_NOT_VERIFIED`: Store is not verified
- `INVALID_REQUEST`: Request validation failed
- `RATE_LIMITED`: Too many requests

#### 2. Connect Site
```http
POST /stores/connect
Content-Type: application/json

{
  "url": "https://example.com",
  "username": "store_admin",
  "password": "your_password"
}
```

Response:
```json
{
  "api_key": "fc_xxxxxxxxxxxx",
  "store_id": 123,
  "is_verified": true
}
```

### Order Management

#### 1. Create Order
```http
POST /orders
X-API-Key: your_api_key
Content-Type: application/json

{
  "order_id": "ORD-123",
  "customer_name": "John Doe",
  "customer_email": "john@example.com",
  "shipping_address": "123 Main St",
  "items": [
    {
      "product_id": "PROD-1",
      "quantity": 2,
      "price": 29.99
    }
  ]
}
```

Response:
```json
{
  "id": 456,
  "order_id": "ORD-123",
  "status": "pending",
  "created_at": "2024-03-20T10:00:00Z"
}
```

#### 2. Get Order Status
```http
GET /orders/{order_id}
X-API-Key: your_api_key
```

Response:
```json
{
  "id": 456,
  "order_id": "ORD-123",
  "status": "processing",
  "tracking_number": "TRK-789",
  "updated_at": "2024-03-20T11:00:00Z"
}
```

## Error Responses

All error responses follow this format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  }
}
```

Common error codes:
- `INVALID_CREDENTIALS`: Authentication failed
- `STORE_NOT_FOUND`: Store doesn't exist
- `STORE_NOT_VERIFIED`: Store is not verified
- `INVALID_REQUEST`: Request validation failed
- `RATE_LIMITED`: Too many requests

## Rate Limiting
- 100 requests per minute per API key
- 1000 requests per minute per IP address

## Webhooks

### Available Events
- `order.created`
- `order.updated`
- `order.cancelled`
- `store.verified`

### Webhook Payload
```json
{
  "event": "order.created",
  "data": {
    "order_id": "ORD-123",
    "status": "pending",
    "created_at": "2024-03-20T10:00:00Z"
  }
}
```

## SDKs
- [Node.js SDK](https://github.com/fastcourier/node-sdk)
- [PHP SDK](https://github.com/fastcourier/php-sdk)
- [Python SDK](https://github.com/fastcourier/python-sdk)

## Support
For API support, contact:
- Email: api@fastcourier.com
- Documentation: https://docs.fastcourier.com
