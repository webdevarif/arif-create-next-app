# Courier Data Integration

## Overview

The application now automatically fetches and stores courier data for customers after each order creation. This provides a comprehensive history of courier information for each customer.

## How It Works

### 1. Automatic Courier Data Fetching

When an order is created through the API (`POST /api/stores/[id]/orders/create`), the system automatically:

1. Creates the order in the database
2. Extracts the customer's phone number from `billing_phone`
3. Fetches courier data from the external API (bdcourier.com)
4. Saves the courier data to the customer's `courier_data` field in the database
5. Logs the entire process for debugging

### 2. Database Schema

The `customers` table includes a `courier_data` field that stores JSON data:

```sql
courier_data String? @db.LongText // JSON format from courier API
```

### 3. API Integration

The system uses the external courier API:
- **Endpoint**: `https://bdcourier.com/api/courier-check`
- **Method**: POST
- **Authentication**: Bearer token (BDCOURIER_API_KEY)
- **Parameter**: `phone` (customer's phone number)

### 4. Logging

The system provides detailed logging at each step:

```
[OrderService] Fetching courier data for phone: 01712345678, store: 1
[CustomerService] Starting fetchAndUpdateCourierData for phone: 01712345678, store: 1
[CustomerService] ✅ External API data fetched for 01712345678: { ... }
[CustomerService] Updating courier data in database for phone: 01712345678, store: 1
[CustomerService] ✅ Database update result: 1 customer(s) updated
[CustomerService] ✅ Database update completed for 01712345678: { success: true, updated: true }
[OrderService] ✅ Courier data saved successfully for 01712345678: { ... }
```

## Manual Courier Data Operations

### Fetch and Update Single Customer

```typescript
import { CustomerService } from '@/services/CustomerService';

// Fetch and update courier data for a specific customer
const result = await CustomerService.fetchAndUpdateCourierData('01712345678', 1);
console.log('Courier data result:', result);
```

### Fetch External Data Only

```typescript
// Fetch data from external API without saving to database
const courierData = await CustomerService.fetchCourierData('01712345678');
console.log('External courier data:', courierData);
```

### Update Database Only

```typescript
// Update database with existing courier data
const updateResult = await CustomerService.updateCustomerCourierData('01712345678', 1, courierData);
console.log('Update result:', updateResult);
```

### Get Stored Courier Data

```typescript
// Retrieve courier data from database
const storedData = await CustomerService.getCourierData('01712345678', 1);
console.log('Stored courier data:', storedData);
```

## API Endpoints

### Manual Courier Check

**POST** `/api/courier/fraud-check`

Request body:
```json
{
  "phone": "01712345678",
  "storeId": "1"
}
```

Or bulk request:
```json
[
  {
    "phone": "01712345678",
    "storeId": "1"
  },
  {
    "phone": "01812345678", 
    "storeId": "1"
  }
]
```

## Environment Variables

Make sure to set the following environment variable:

```env
BDCOURIER_API_KEY=your_courier_api_key_here
```

## Error Handling

The system handles various error scenarios:

1. **API Key Missing**: Returns error if `BDCOURIER_API_KEY` is not configured
2. **External API Failure**: Logs error but doesn't fail the order creation
3. **Database Update Failure**: Logs error but continues with order creation
4. **Invalid Phone Numbers**: Handled gracefully with appropriate error messages

## Benefits

1. **Automatic History**: Every order automatically builds courier history
2. **Non-blocking**: Courier data fetching doesn't delay order creation
3. **Comprehensive Logging**: Full visibility into the process
4. **Error Resilience**: Order creation succeeds even if courier data fails
5. **Manual Override**: Can manually fetch/update courier data when needed

## Usage Examples

### React Hook Usage

```typescript
import { useCourierData } from '@/hooks/useCourier';

// In a component
const { courierData, isLoading, error, refresh } = useCourierData('01712345678', 1);

// Refresh courier data
const handleRefresh = () => {
  refresh();
};
```

### Display Courier Data

```typescript
import { CourierDataCard } from '@/components/courier/CourierDataCard';

// In a component
<CourierDataCard 
  phone="01712345678" 
  storeId={1} 
  onRefresh={() => console.log('Refreshed')} 
/>
``` 