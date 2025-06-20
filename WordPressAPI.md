# Fast Courier API Documentation

## Overview
Fast Courier provides a RESTful API for managing stores, orders, and products. The API uses JSON for request and response bodies.

## Base URL
```
https://your-wordpress-site.com/wp-json/fast-courier/v1
```

## Authentication
All API requests require an API key to be passed in the header:
```
X-API-Key: your_api_key
```

## Store Connection Endpoints

### Check Store Connection Status

Check if a WordPress store is connected to Fast Courier.

```http
GET /store/status
```

#### Description
This endpoint allows external applications to check if a WordPress store is currently connected to Fast Courier. No authentication is required for this endpoint.

#### Example Request

```bash
curl -X GET \
  'https://your-wordpress-site.com/wp-json/fast-courier/v1/store/status'
```

#### Success Response

```json
{
  "success": true,
  "data": {
    "connected": true,
    "store_id": "123",
    "store_url": "https://your-wordpress-site.com",
    "timestamp": "2024-01-01T12:00:00+00:00"
  }
}
```

#### Response Fields

| Field            | Type    | Description                                    |
|------------------|---------|------------------------------------------------|
| success          | boolean | Whether the request was successful             |
| data.connected   | boolean | Whether the store is connected to Fast Courier |
| data.store_id    | string  | Store ID if connected                          |
| data.store_url   | string  | Store URL                                      |
| data.timestamp   | string  | Current timestamp (ISO 8601)                   |

#### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "code": "error_code"
}
```

### Connect Store via Redirect

Connect a WordPress store to Fast Courier via redirect.

```http
GET /store/connect
```

#### Description
This endpoint allows external applications to connect a WordPress store to Fast Courier by redirecting the user to this URL. The connection is established using the provided API key and store ID.

#### Query Parameters

| Parameter    | Type    | Required | Description                                    |
|--------------|---------|----------|------------------------------------------------|
| api_key      | string  | Yes      | API key for the store                          |
| store_id     | string  | Yes      | Store ID from your system                      |
| redirect_url | string  | No       | URL to redirect back after connection          |

#### Example Request

```bash
curl -X GET \
  'https://your-wordpress-site.com/wp-json/fast-courier/v1/store/connect?api_key=your_api_key&store_id=123&redirect_url=https://your-second-website.com/callback'
```

#### Success Response (No Redirect)

If no `redirect_url` is provided, returns JSON response:

```json
{
  "success": true,
  "data": {
    "message": "Store connected successfully",
    "store_id": "123",
    "store_url": "https://your-wordpress-site.com",
    "connected_at": "2024-01-01T12:00:00+00:00"
  }
}
```

#### Redirect Response (With Redirect URL)

If `redirect_url` is provided, redirects to:
```
https://your-second-website.com/callback?status=success&store_id=123&message=Store%20connected%20successfully
```

#### Response Fields

| Field            | Type    | Description                                    |
|------------------|---------|------------------------------------------------|
| success          | boolean | Whether the request was successful             |
| data.message     | string  | Success message                                |
| data.store_id    | string  | Store ID that was connected                    |
| data.store_url   | string  | Store URL                                      |
| data.connected_at| string  | Connection timestamp (ISO 8601)                |

#### Error Response

```json
{
  "success": false,
  "message": "Missing required parameters: api_key, store_id",
  "code": "missing_parameters"
}
```

Common Error Codes:
- `missing_parameters`: Required parameters are missing
- `connection_failed`: Failed to save connection

#### Example Usage

##### JavaScript (Fetch API)
```javascript
const checkStoreStatus = async (wordpressUrl) => {
    const response = await fetch(`${wordpressUrl}/wp-json/fast-courier/v1/store/status`);
    return await response.json();
};

const connectStore = async (wordpressUrl, apiKey, storeId, redirectUrl = null) => {
    const params = new URLSearchParams({
        api_key: apiKey,
        store_id: storeId
    });
    
    if (redirectUrl) {
        params.append('redirect_url', redirectUrl);
    }
    
    const response = await fetch(`${wordpressUrl}/wp-json/fast-courier/v1/store/connect?${params}`);
    return await response.json();
};
```

##### PHP
```php
function checkStoreStatus($wordpressUrl) {
    $url = $wordpressUrl . '/wp-json/fast-courier/v1/store/status';
    $response = wp_remote_get($url);
    return json_decode(wp_remote_retrieve_body($response), true);
}

function connectStore($wordpressUrl, $apiKey, $storeId, $redirectUrl = null) {
    $params = [
        'api_key' => $apiKey,
        'store_id' => $storeId
    ];
    
    if ($redirectUrl) {
        $params['redirect_url'] = $redirectUrl;
    }
    
    $url = $wordpressUrl . '/wp-json/fast-courier/v1/store/connect?' . http_build_query($params);
    $response = wp_remote_get($url);
    return json_decode(wp_remote_retrieve_body($response), true);
}
```

## Plugin PHP Integration (Namespace)
All plugin classes are now namespaced under `FastCourier\Inc` and are located in the `Inc/` directory. When using or extending these classes in your own code, reference them as:

```php
use FastCourier\Inc\FastCourierProduct;
use FastCourier\Inc\FastCourierOrder;
use FastCourier\Inc\FastCourierCustomer;
// etc.
```

For example, to instantiate a product search:
```php
$product_api = new \FastCourier\Inc\FastCourierProduct();
```

## API Endpoints

### Product Search

Search for products in the store's catalog. The search is flexible and supports partial matches, making it ideal for multilingual content.

```http
GET /products/search
```

#### Query Parameters

| Parameter | Type    | Required | Description                                    |
|-----------|---------|----------|------------------------------------------------|
| query     | string  | No       | Search term to find products. Matches product name, slug, SKU, or category. Supports partial matches and is case-insensitive. |
| limit     | integer | No       | Number of results to return (default: 10)      |

#### Headers

| Header    | Description                    |
|-----------|--------------------------------|
| X-API-Key | Your store's API key          |

#### Example Request

```bash
curl -X GET \
  'https://your-wordpress-site.com/wp-json/fast-courier/v1/products/search?query=shirt&limit=5' \
  -H 'X-API-Key: your_api_key'
```

#### Success Response

```json
{
    "success": true,
    "data": {
        "products": [
            {
                "id": 123,
                "name": "Blue T-Shirt",
                "slug": "blue-t-shirt",
                "sku": "TSH-001",
                "price": "29.99",
                "regular_price": "39.99",
                "sale_price": "29.99",
                "stock_status": "instock",
                "stock_quantity": 10,
                "image_url": "https://example.com/image.jpg",
                "categories": ["Clothing", "T-Shirts"],
                "permalink": "https://example.com/product/blue-t-shirt"
            }
        ],
        "total": 1
    }
}
```

#### Response Fields

| Field          | Type    | Description                                    |
|----------------|---------|------------------------------------------------|
| success        | boolean | Whether the request was successful             |
| data.products  | array   | Array of product objects                       |
| data.total     | integer | Total number of products found                 |

#### Product Object Fields

| Field          | Type    | Description                                    |
|----------------|---------|------------------------------------------------|
| id             | integer | Product ID                                     |
| name           | string  | Product name                                   |
| slug           | string  | Product slug (URL-friendly name)               |
| sku            | string  | Product SKU                                    |
| price          | string  | Current price                                  |
| regular_price  | string  | Regular price (before sale)                    |
| sale_price     | string  | Sale price (if on sale)                        |
| stock_status   | string  | Stock status (instock/outofstock)              |
| stock_quantity | integer | Available quantity                             |
| image_url      | string  | URL of the main product image                  |
| categories     | array   | Array of category names                        |
| permalink      | string  | URL to the product page                        |

#### Search Behavior

The product search is designed to be flexible and user-friendly:

1. **Partial Matches**: The search will match partial words in product names and slugs
2. **Case Insensitive**: Search is not case-sensitive
3. **Multiple Fields**: Searches across:
   - Product name
   - Product slug
   - SKU
   - Category slug
4. **Multilingual Support**: Works well with non-Latin characters (e.g., Bengali, Arabic)
5. **Optional Query**: If no query is provided, returns all products (up to limit)

#### Example Usage

##### JavaScript (Fetch API)
```javascript
const searchProducts = async (query, limit = 10) => {
    const response = await fetch(
        `https://your-wordpress-site.com/wp-json/fast-courier/v1/products/search?query=${encodeURIComponent(query)}&limit=${limit}`,
        {
            headers: {
                'X-API-Key': 'your_api_key'
            }
        }
    );
    return await response.json();
};
```

##### PHP
```php
$api_key = 'your_api_key';
$query = 'shirt';
$limit = 10;

$url = "https://your-wordpress-site.com/wp-json/fast-courier/v1/products/search?query={$query}&limit={$limit}";
$args = [
    'headers' => [
        'X-API-Key' => $api_key
    ]
];

$response = wp_remote_get($url, $args);
$data = json_decode(wp_remote_retrieve_body($response), true);
```

#### Error Responses

```json
{
    "code": "invalid_api_key",
    "message": "Invalid API key",
    "data": {
        "status": 401
    }
}
```

Common Error Codes:
- `invalid_api_key`: The provided API key is invalid
- `rest_missing_callback_param`: Required parameter is missing
- `rest_invalid_param`: Invalid parameter value

## Rate Limiting
- 100 requests per minute per API key
- 1000 requests per minute per IP address

## Example Usage

### JavaScript (Fetch API)
```javascript
const searchProducts = async (query, limit = 10) => {
    const response = await fetch(
        `https://your-wordpress-site.com/wp-json/fast-courier/v1/products/search?query=${encodeURIComponent(query)}&limit=${limit}`,
        {
            headers: {
                'X-API-Key': 'your_api_key'
            }
        }
    );
    return await response.json();
};
```

### PHP
```php
$api_key = 'your_api_key';
$query = 'shirt';
$limit = 10;

$url = "https://your-wordpress-site.com/wp-json/fast-courier/v1/products/search?query={$query}&limit={$limit}";
$args = [
    'headers' => [
        'X-API-Key' => $api_key
    ]
];

$response = wp_remote_get($url, $args);
$data = json_decode(wp_remote_retrieve_body($response), true);
```

## Support
For API support, contact:
- Email: support@fastcourier.com
- Documentation: https://docs.fastcourier.com

### Customer Search

Search for customers in the store.

```http
GET /customers/search
```

#### Query Parameters

| Parameter | Type    | Required | Description                                    |
|-----------|---------|----------|------------------------------------------------|
| query     | string  | Yes      | Search term to find customers. Matches billing phone digits, email, display_name, first_name, or last_name (case-insensitive, phone digits only). |
| limit     | integer | No       | Number of results to return (default: 10)      |

#### Headers

| Header    | Description                    |
|-----------|--------------------------------|
| X-API-Key | Your store's API key          |

#### Example Request

```bash
curl -X GET \
  'https://your-wordpress-site.com/wp-json/fast-courier/v1/customers/search?query=john&limit=5' \
  -H 'X-API-Key: your_api_key'
```

#### Success Response

```json
{
    "success": true,
    "data": {
        "customers": [
            {
                "id": 123,
                "username": "john_doe",
                "email": "john@example.com",
                "first_name": "John",
                "last_name": "Doe",
                "display_name": "John Doe",
                "billing": {
                    "address_1": "123 Main St",
                    "address_2": "Apt 4B",
                    "city": "New York",
                    "state": "NY",
                    "postcode": "10001",
                    "country": "US",
                    "phone": "+1234567890"
                },
                "shipping": {
                    "address_1": "123 Main St",
                    "address_2": "Apt 4B",
                    "city": "New York",
                    "state": "NY",
                    "postcode": "10001",
                    "country": "US"
                },
                "date_created": "2024-01-01T00:00:00+00:00",
                "last_order_date": "2024-03-15T10:30:00+00:00",
                "total_spent": "1500.00",
                "order_count": 5
            }
        ],
        "total": 1
    }
}
```

#### Response Fields

| Field            | Type    | Description                                    |
|------------------|---------|------------------------------------------------|
| success          | boolean | Whether the request was successful             |
| data.customers   | array   | Array of customer objects                      |
| data.total       | integer | Total number of customers found                |

#### Customer Object Fields

| Field            | Type    | Description                                    |
|------------------|---------|------------------------------------------------|
| id               | integer | Customer ID                                    |
| username         | string  | Customer username                              |
| email            | string  | Customer email address                         |
| first_name       | string  | Customer's first name                          |
| last_name        | string  | Customer's last name                           |
| display_name     | string  | Customer's display name                        |
| billing          | object  | Billing address information                    |
| shipping         | object  | Shipping address information                   |
| date_created     | string  | Customer account creation date (ISO 8601)      |
| last_order_date  | string  | Date of last order (ISO 8601)                  |
| total_spent      | string  | Total amount spent by customer                 |
| order_count      | integer | Total number of orders placed                  |

#### Billing/Shipping Address Fields

| Field      | Type   | Description                    |
|------------|--------|--------------------------------|
| address_1  | string | Primary address line          |
| address_2  | string | Secondary address line        |
| city       | string | City name                     |
| state      | string | State/province                |
| postcode   | string | Postal/ZIP code               |
| country    | string | Country code                  |
| phone      | string | Phone number (billing only)   |

#### Error Responses

```json
{
    "code": "invalid_api_key",
    "message": "Invalid API key",
    "data": {
        "status": 401
    }
}
```

Common Error Codes:
- `invalid_api_key`: The provided API key is invalid
- `rest_missing_callback_param`: Required parameter is missing
- `rest_invalid_param`: Invalid parameter value

### Example Usage

#### JavaScript (Fetch API)
```javascript
const searchCustomers = async (query, limit = 10) => {
    const response = await fetch(
        `https://your-wordpress-site.com/wp-json/fast-courier/v1/customers/search?query=${encodeURIComponent(query)}&limit=${limit}`,
        {
            headers: {
                'X-API-Key': 'your_api_key'
            }
        }
    );
    return await response.json();
};
```

#### PHP
```php
$api_key = 'your_api_key';
$query = 'john';
$limit = 10;

$url = "https://your-wordpress-site.com/wp-json/fast-courier/v1/customers/search?query={$query}&limit={$limit}";
$args = [
    'headers' => [
        'X-API-Key' => $api_key
    ]
];

$response = wp_remote_get($url, $args);
$data = json_decode(wp_remote_retrieve_body($response), true);
```

### Order Search

Search and filter orders in the store.

```http
GET /orders/search
```

#### Query Parameters

| Parameter | Type    | Required | Description                                    |
|-----------|---------|----------|------------------------------------------------|
| query     | string  | No       | Search term to find orders                     |
| status    | string  | No       | Filter by order status                         |
| date_from | string  | No       | Filter orders from date (YYYY-MM-DD)           |
| date_to   | string  | No       | Filter orders to date (YYYY-MM-DD)             |
| limit     | integer | No       | Number of results per page (default: 10)       |
| page      | integer | No       | Page number (default: 1)                       |

#### Headers

| Header    | Description                    |
|-----------|--------------------------------|
| X-API-Key | Your store's API key          |

#### Example Request

```bash
curl -X GET \
  'https://your-wordpress-site.com/wp-json/fast-courier/v1/orders/search?status=processing&date_from=2024-01-01&limit=5' \
  -H 'X-API-Key: your_api_key'
```

#### Success Response

```json
{
    "success": true,
    "data": {
        "orders": [
            {
                "id": 123,
                "number": "1234",
                "status": "processing",
                "date_created": "2024-03-15T10:30:00+00:00",
                "date_modified": "2024-03-15T11:00:00+00:00",
                "total": "150.00",
                "currency": "USD",
                "customer": {
                    "id": 456,
                    "email": "john@example.com",
                    "first_name": "John",
                    "last_name": "Doe",
                    "phone": "+1234567890"
                },
                "billing": {
                    "address_1": "123 Main St",
                    "address_2": "Apt 4B",
                    "city": "New York",
                    "state": "NY",
                    "postcode": "10001",
                    "country": "US"
                },
                "shipping": {
                    "address_1": "123 Main St",
                    "address_2": "Apt 4B",
                    "city": "New York",
                    "state": "NY",
                    "postcode": "10001",
                    "country": "US"
                },
                "payment_method": "Credit Card",
                "shipping_method": "Standard Shipping",
                "shipping_total": "10.00",
                "tax_total": "12.50",
                "items": [
                    {
                        "id": 789,
                        "product_id": 101,
                        "name": "Blue T-Shirt",
                        "quantity": 2,
                        "total": "50.00",
                        "subtotal": "60.00",
                        "sku": "TSH-001",
                        "image_url": "https://example.com/image.jpg"
                    }
                ],
                "notes": [
                    {
                        "date": "2024-03-15T10:35:00+00:00",
                        "content": "Order processing started"
                    }
                ]
            }
        ],
        "total": 1,
        "page": 1,
        "total_pages": 1
    }
}
```

#### Response Fields

| Field            | Type    | Description                                    |
|------------------|---------|------------------------------------------------|
| success          | boolean | Whether the request was successful             |
| data.orders      | array   | Array of order objects                         |
| data.total       | integer | Total number of orders found                   |
| data.page        | integer | Current page number                            |
| data.total_pages | integer | Total number of pages                          |

#### Order Object Fields

| Field            | Type    | Description                                    |
|------------------|---------|------------------------------------------------|
| id               | integer | Order ID                                       |
| number           | string  | Order number                                   |
| status           | string  | Order status                                   |
| date_created     | string  | Order creation date (ISO 8601)                 |
| date_modified    | string  | Last modification date (ISO 8601)              |
| total            | string  | Order total amount                             |
| currency         | string  | Currency code                                  |
| customer         | object  | Customer information                           |
| billing          | object  | Billing address                                |
| shipping         | object  | Shipping address                               |
| payment_method   | string  | Payment method title                           |
| shipping_method  | string  | Shipping method title                          |
| shipping_total   | string  | Shipping cost                                  |
| tax_total        | string  | Total tax amount                               |
| items            | array   | Order items                                    |
| notes            | array   | Order notes                                    |

#### Order Item Fields

| Field       | Type    | Description                    |
|-------------|---------|--------------------------------|
| id          | integer | Order item ID                  |
| product_id  | integer | Product ID                     |
| name        | string  | Product name                   |
| quantity    | integer | Quantity ordered               |
| total       | string  | Total price                    |
| subtotal    | string  | Subtotal before discounts      |
| sku         | string  | Product SKU                    |
| image_url   | string  | Product image URL              |

#### Order Note Fields

| Field    | Type   | Description                    |
|----------|--------|--------------------------------|
| date     | string | Note creation date (ISO 8601)  |
| content  | string | Note content                   |

#### Error Responses

```json
{
    "code": "invalid_api_key",
    "message": "Invalid API key",
    "data": {
        "status": 401
    }
}
```

Common Error Codes:
- `invalid_api_key`: The provided API key is invalid
- `rest_missing_callback_param`: Required parameter is missing
- `rest_invalid_param`: Invalid parameter value

### Example Usage

#### JavaScript (Fetch API)
```javascript
const searchOrders = async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(
        `https://your-wordpress-site.com/wp-json/fast-courier/v1/orders/search?${queryString}`,
        {
            headers: {
                'X-API-Key': 'your_api_key'
            }
        }
    );
    return await response.json();
};

// Example usage:
searchOrders({
    status: 'processing',
    date_from: '2024-01-01',
    limit: 10,
    page: 1
});
```

#### PHP
```php
$api_key = 'your_api_key';
$params = [
    'status' => 'processing',
    'date_from' => '2024-01-01',
    'limit' => 10,
    'page' => 1
];

$url = "https://your-wordpress-site.com/wp-json/fast-courier/v1/orders/search?" . http_build_query($params);
$args = [
    'headers' => [
        'X-API-Key' => $api_key
    ]
];

$response = wp_remote_get($url, $args);
$data = json_decode(wp_remote_retrieve_body($response), true);
```

### Get Bangladesh Districts (Billing States)

Fetch the list of Bangladesh districts (WooCommerce billing_state options) dynamically from the store.

```http
GET /districts
```

#### Headers

| Header      | Description           |
|-------------|-----------------------|
| X-API-Key   | Your store's API key  |

#### Description
Returns all Bangladesh districts (billing_state options) as configured in WooCommerce. Each district is an object with `value` (district code) and `label` (district name).

#### Example Request

```bash
curl -X GET \
  'https://your-wordpress-site.com/wp-json/fast-courier/v1/districts' \
  -H 'X-API-Key: your_api_key'
```

#### Success Response

```json
{
  "success": true,
  "data": {
    "districts": [
      { "value": "BD-05", "label": "Bagerhat" },
      { "value": "BD-01", "label": "Bandarban" },
      { "value": "BD-02", "label": "Barguna" },
      { "value": "BD-06", "label": "Barishal" },
      { "value": "BD-07", "label": "Bhola" },
      { "value": "BD-03", "label": "Bogura" },
      { "value": "BD-04", "label": "Brahmanbaria" },
      { "value": "BD-09", "label": "Chandpur" },
      { "value": "BD-10", "label": "Chattogram" },
      { "value": "BD-12", "label": "Chuadanga" },
      { "value": "BD-11", "label": "Cox's Bazar" },
      { "value": "BD-08", "label": "Cumilla" },
      { "value": "BD-13", "label": "Dhaka" },
      { "value": "BD-14", "label": "Dinajpur" },
      { "value": "BD-15", "label": "Faridpur" },
      { "value": "BD-16", "label": "Feni" },
      { "value": "BD-17", "label": "Gaibandha" },
      { "value": "BD-18", "label": "Gazipur" },
      { "value": "BD-19", "label": "Gopalganj" },
      { "value": "BD-20", "label": "Habiganj" },
      { "value": "BD-21", "label": "Jamalpur" },
      { "value": "BD-22", "label": "Jashore" },
      { "value": "BD-25", "label": "Jhalokati" },
      { "value": "BD-23", "label": "Jhenaidah" },
      { "value": "BD-24", "label": "Joypurhat" },
      { "value": "BD-29", "label": "Khagrachhari" },
      { "value": "BD-27", "label": "Khulna" },
      { "value": "BD-26", "label": "Kishoreganj" }
      // ... more districts as configured in WooCommerce ...
    ]
  }
}
```

#### Error Response (if WooCommerce is not active)

```json
{
  "code": "woocommerce_not_active",
  "message": "WooCommerce is not active",
  "data": {
    "status": 500
  }
}
```
