# Fast Courier API Documentation

## Overview
The Fast Courier API provides endpoints for managing orders, customers, and stores. The API supports both session-based authentication and API key authentication.

## Authentication

### API Key Authentication
Include your store's API key in the request headers:
```
X-API-Key: your_api_key_here
```

### Session-based Authentication
For web applications, you can use session-based authentication by including credentials in the request.

## Order Attribution (WooCommerce-style)

The API automatically processes order attribution data similar to WooCommerce's OrderAttributionMeta trait:

### Automatic Detection
- **Origin**: Automatically determined based on UTM parameters, referrer, and source type
- **Device Type**: Detected from User-Agent (Mobile, Tablet, Desktop)
- **Browser & OS**: Extracted from User-Agent string
- **IP Address**: Automatically captured from request headers
- **Source Type**: Determined from UTM parameters and referrer analysis

### Origin Types
- `utm`: UTM campaign traffic
- `organic`: Search engine traffic (Google, Bing, Yahoo, etc.)
- `referral`: Social media and external site traffic
- `typein`: Direct traffic
- `mobile_app`: Mobile application traffic
- `admin`: Web admin interface

### Attribution Fields
The API automatically processes these fields if provided:
- `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`
- `referrer` (or automatically captured from Referer header)
- `user_agent` (or automatically captured from User-Agent header)
- `ip_address` (or automatically captured from request headers)

## Endpoints

### Create Order
**POST** `/api/orders/create`

Creates a new order with automatic attribution processing.

#### Request Body
```json
{
  "order_id": "string (required)",
  "invoice_id": "string (optional)",
  "order_date": "ISO date string (optional, defaults to current date)",
  "order_status": "string (optional, defaults to 'processing')",
  "customer_name": "string (required)",
  "billing_address": "string (required)",
  "billing_city": "string (required)",
  "billing_phone": "string (required)",
  "total_price": "number (required)",
  "subtotal": "number (optional)",
  "shipping_total": "number (optional)",
  "discount_total": "number (optional)",
  "order_items": "string (JSON string of order items)",
  
  // Attribution fields (optional - will be auto-detected if not provided)
  "utm_source": "string",
  "utm_medium": "string", 
  "utm_campaign": "string",
  "utm_term": "string",
  "utm_content": "string",
  "referrer": "string",
  "user_agent": "string",
  "ip_address": "string",
  
  // Additional fields...
  "customer_email": "string",
  "customer_phone": "string",
  "billing_first_name": "string",
  "billing_last_name": "string",
  "billing_company": "string",
  "billing_state": "string",
  "billing_postcode": "string",
  "billing_country": "string",
  "billing_email": "string",
  "shipping_first_name": "string",
  "shipping_last_name": "string",
  "shipping_company": "string",
  "shipping_address_1": "string",
  "shipping_address_2": "string",
  "shipping_city": "string",
  "shipping_state": "string",
  "shipping_postcode": "string",
  "shipping_country": "string",
  "payment_method": "string",
  "payment_method_title": "string",
  "transaction_id": "string",
  "payment_status": "string",
  "shipping_method": "string",
  "tax_total": "number",
  "coupon_codes": "string",
  "order_notes": "string",
  "customer_note": "string",
  "meta_data": "string",
  "store_id": "number (required for session auth)"
}
```

#### Response
```json
{
  "success": true,
  "data": {
    "id": 123,
    "order_id": "ORD-2024-001",
    "order_status": "processing",
    "created_at": "2024-01-01T00:00:00.000Z",
    "origin": "Direct",
    "device_type": "Desktop"
  }
}
```

#### Attribution Response
The API automatically processes attribution data and returns:
- `origin`: Human-readable origin (e.g., "Direct", "Source: Google", "Organic: Bing")
- `device_type`: Detected device type (Mobile, Tablet, Desktop)

### Bulk Create Orders
**POST** `/api/orders/bulk-create`

Creates multiple orders in a single request with automatic attribution processing.

#### Request Body
```json
{
  "orders": [
    {
      "order_id": "string (required)",
      "customer_name": "string (required)",
      "billing_address": "string (required)",
      "billing_city": "string (required)",
      "billing_phone": "string (required)",
      "total_price": "number (required)",
      // ... other fields same as single order
    }
  ]
}
```

#### Response
```json
{
  "success": true,
  "summary": {
    "total": 5,
    "successful": 4,
    "failed": 1
  },
  "results": [
    {
      "success": true,
      "data": {
        "id": 123,
        "order_id": "ORD-2024-001",
        "origin": "Direct",
        "device_type": "Desktop"
      }
    },
    {
      "success": false,
      "message": "Order ID already exists",
      "order_id": "ORD-2024-002"
    }
  ]
}
```

### Get Orders
**GET** `/api/orders/[storeId]?page=1&limit=20`

Retrieves orders for a specific store with pagination.

#### Query Parameters
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

#### Response
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": 123,
        "order_id": "ORD-2024-001",
        "order_date": "2024-01-01T00:00:00.000Z",
        "order_status": "processing",
        "customer_name": "John Doe",
        "total_price": 150.00,
        "origin": "Direct",
        "device_type": "Desktop",
        "browser": "Chrome",
        "os": "Windows",
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

### Get Order Details
**GET** `/api/orders/[id]`

Retrieves detailed information about a specific order.

#### Response
```json
{
  "success": true,
  "data": {
    "id": 123,
    "order_id": "ORD-2024-001",
    "order_date": "2024-01-01T00:00:00.000Z",
    "order_status": "processing",
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "customer_phone": "+1234567890",
    "billing_address": "123 Main St",
    "billing_city": "New York",
    "billing_phone": "+1234567890",
    "total_price": 150.00,
    "subtotal": 140.00,
    "shipping_total": 10.00,
    "discount_total": 0.00,
    "order_items": "[{\"name\":\"Product 1\",\"quantity\":2,\"price\":70.00}]",
    "origin": "Direct",
    "device_type": "Desktop",
    "browser": "Chrome",
    "os": "Windows",
    "ip_address": "192.168.1.1",
    "user_agent": "Mozilla/5.0...",
    "referrer": "https://example.com",
    "utm_source": "google",
    "utm_medium": "cpc",
    "utm_campaign": "summer_sale",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Update Order
**PUT** `/api/orders/[id]`

Updates an existing order.

#### Request Body
Same as create order, but all fields are optional.

#### Response
```json
{
  "success": true,
  "data": {
    "id": 123,
    "order_id": "ORD-2024-001",
    "order_status": "completed",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Delete Order
**DELETE** `/api/orders/[id]`

Deletes an order.

#### Response
```json
{
  "success": true,
  "message": "Order deleted successfully"
}
```

## Customer Management

### Get Customers
**GET** `/api/customers/[storeId]?page=1&limit=20&search=query`

Retrieves customers for a specific store with search and pagination.

#### Query Parameters
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `search`: Search query for customer name, email, or phone

#### Response
```json
{
  "success": true,
  "data": {
    "customers": [
      {
        "id": 456,
        "first_name": "John",
        "last_name": "Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "billing": {
          "first_name": "John",
          "last_name": "Doe",
          "company": "ACME Corp",
          "address_1": "123 Main St",
          "address_2": "Apt 4B",
          "city": "New York",
          "state": "NY",
          "postcode": "10001",
          "country": "US",
          "email": "john@example.com",
          "phone": "+1234567890"
        },
        "shipping": {
          "first_name": "John",
          "last_name": "Doe",
          "company": "ACME Corp",
          "address_1": "123 Main St",
          "address_2": "Apt 4B",
          "city": "New York",
          "state": "NY",
          "postcode": "10001",
          "country": "US"
        },
        "orders_count": 5,
        "total_spent": 750.00,
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

## Courier Data Management

### Get Customer Courier Data
**GET** `/api/stores/[id]/customers/[phone]/courier`

Retrieves courier data for a specific customer from the database.

#### Response
```json
{
  "success": true,
  "data": {
    "status": "active",
    "courier_info": {
      "name": "John Doe",
      "phone": "01742802367",
      "area": "Dhaka"
    }
  },
  "lastUpdated": "2024-01-15T10:30:00.000Z"
}
```

### Update Customer Courier Data
**POST** `/api/stores/[id]/customers/[phone]/courier`

Fetches fresh courier data from the external API and updates the customer record.

#### Response
```json
{
  "success": true,
  "data": {
    "status": "active",
    "courier_info": {
      "name": "John Doe",
      "phone": "01742802367",
      "area": "Dhaka"
    }
  },
  "updated": true
}
```

### Bulk Courier Check
**POST** `/api/courier/fraud-check`

Performs courier data checks for multiple customers at once.

#### Request Body
```json
[
  {
    "phone": "01742802367",
    "storeId": "123"
  },
  {
    "phone": "01812345678",
    "storeId": "123"
  }
]
```

#### Response
```json
{
  "success": true,
  "summary": {
    "total": 2,
    "successful": 2,
    "failed": 0
  },
  "results": [
    {
      "success": true,
      "phone": "01742802367",
      "data": {
        "status": "active",
        "courier_info": {
          "name": "John Doe",
          "phone": "01742802367",
          "area": "Dhaka"
        }
      }
    },
    {
      "success": true,
      "phone": "01812345678",
      "data": {
        "status": "inactive",
        "courier_info": {
          "name": "Jane Smith",
          "phone": "01812345678",
          "area": "Chittagong"
        }
      }
    }
  ]
}
```

## Store Management

### Get Store
**GET** `/api/stores/[id]`

Retrieves store information.

#### Response
```json
{
  "success": true,
  "data": {
    "id": 789,
    "name": "My Store",
    "url": "https://mystore.com",
    "username": "mystore",
    "is_verified": true,
    "is_active": true,
    "api_key": "sk_...",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Connect Store
**POST** `/api/stores/connect`

Connects a WooCommerce store to the system.

#### Request Body
```json
{
  "store_url": "https://mystore.com",
  "consumer_key": "ck_...",
  "consumer_secret": "cs_..."
}
```

#### Response
```json
{
  "success": true,
  "data": {
    "id": 789,
    "name": "My Store",
    "url": "https://mystore.com",
    "api_key": "sk_...",
    "is_verified": true
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common HTTP Status Codes
- `200`: Success
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (access denied)
- `404`: Not Found
- `409`: Conflict (e.g., order ID already exists)
- `500`: Internal Server Error

## Rate Limiting

API requests are rate-limited to prevent abuse. Limits are applied per API key and per IP address.

## Webhooks

Coming soon - webhook support for real-time order updates.

## SDKs and Libraries

Coming soon - official SDKs for popular programming languages.
