# Phone Validation Schemas - Usage Examples

This document shows how to use the reusable phone validation schemas defined in `commonSchemas`.

## Available Phone Validation Schemas

### 1. `commonSchemas.phone`
**Required phone number validation** - validates and normalizes Bangladeshi phone numbers.

```typescript
import { commonSchemas } from '@/app/[locale]/types/core';

// Basic usage
const phoneSchema = commonSchemas.phone;
const result = phoneSchema.safeParse('01712345678');

if (result.success) {
  console.log('Valid phone:', result.data); // '01712345678'
} else {
  console.log('Invalid phone:', result.error.errors[0].message);
}
```

### 2. `commonSchemas.optionalPhone`
**Optional phone validation** - allows empty strings or valid phone numbers.

```typescript
const optionalPhoneSchema = commonSchemas.optionalPhone;

// These are all valid:
optionalPhoneSchema.parse(''); // ✅ Empty string
optionalPhoneSchema.parse('01712345678'); // ✅ Valid phone
optionalPhoneSchema.parse('+8801712345678'); // ✅ International format

// This is invalid:
optionalPhoneSchema.parse('invalid'); // ❌ Invalid format
```

### 3. `commonSchemas.alternativePhone`
**Alternative phone validation** - specifically for secondary phone numbers.

```typescript
const alternativePhoneSchema = commonSchemas.alternativePhone;

// Perfect for order forms with alternative phone field
const orderSchema = z.object({
  name: z.string(),
  phone: commonSchemas.phone,
  alternative_phone: commonSchemas.alternativePhone.optional(),
});
```

### 4. `commonSchemas.phoneWithNormalization`
**Phone with automatic normalization** - returns normalized phone number.

```typescript
const normalizedPhoneSchema = commonSchemas.phoneWithNormalization;

// Automatically normalizes to standard format
const result = normalizedPhoneSchema.parse('+8801712345678');
console.log(result); // '01712345678' (normalized format)
```

### 5. `commonSchemas.phoneArray`
**Array of phone numbers** - validates multiple phone numbers.

```typescript
const phoneArraySchema = commonSchemas.phoneArray;

// Validates all phones in array
const result = phoneArraySchema.safeParse([
  '01712345678',
  '01812345678',
  '+8801912345678'
]);

if (result.success) {
  console.log('All phones are valid');
} else {
  console.log('Some phones are invalid');
}
```

### 6. `commonSchemas.phoneWithAvailability`
**Base schema for availability checking** - can be extended with custom logic.

```typescript
// Base validation
const phoneWithAvailabilitySchema = commonSchemas.phoneWithAvailability;

// Extend with custom availability check
const customPhoneSchema = phoneWithAvailabilitySchema.refine(
  async (phone) => {
    // Custom availability check logic
    const exists = await checkPhoneExists(phone);
    return !exists;
  },
  {
    message: 'Phone number already exists'
  }
);
```

## Usage in Forms

### Customer Form Example

```typescript
import { z } from 'zod';
import { commonSchemas } from '@/app/[locale]/types/core';

export const customerFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: commonSchemas.optionalEmail,
  phone: commonSchemas.phone, // Required phone
  billing_address: z.string().min(1, 'Address is required'),
  billing_state: z.string().min(1, 'State is required'),
});

export type CustomerFormData = z.infer<typeof customerFormSchema>;
```

### Order Form Example

```typescript
export const orderFormSchema = z.object({
  name: z.string().optional(),
  phone: commonSchemas.phone.optional(), // Optional if customer is selected
  alternative_phone: commonSchemas.alternativePhone.optional(),
  address: z.string().min(1, 'Address is required'),
  district: z.string().min(1, 'District is required'),
  item_description: z.string().min(1, 'Item description is required'),
});
```

### Bulk Operations Example

```typescript
export const bulkPhoneCheckSchema = z.object({
  phones: commonSchemas.phoneArray,
  store_id: commonSchemas.storeId,
});
```

## Usage in Services

### Service Method Example

```typescript
import { commonSchemas } from '@/app/[locale]/types/core';
import { normalizePhoneNumber } from '@/app/[locale]/lib/utils';

export class CustomerService {
  static async addCustomer(customerData: any, storeId: number) {
    try {
      // Validate phone using commonSchemas
      const phoneSchema = commonSchemas.phone;
      const phoneValidation = phoneSchema.safeParse(customerData.phone);
      
      if (!phoneValidation.success) {
        return {
          success: false,
          error: phoneValidation.error.errors[0]?.message || 'Invalid phone number'
        };
      }

      // Normalize phone for database storage
      const normalizedPhone = normalizePhoneNumber(customerData.phone) || customerData.phone;

      // Check if customer exists
      const existingCustomer = await this.checkPhoneExists(normalizedPhone, storeId);
      if (existingCustomer) {
        return {
          success: false,
          error: 'Customer with this phone number already exists'
        };
      }

      // Create customer with normalized phone
      const newCustomer = await db.customers.create({
        data: {
          ...customerData,
          phone: normalizedPhone,
          store_id: storeId,
        }
      });

      return { success: true, customer: newCustomer };
    } catch (error) {
      return { success: false, error: 'Failed to add customer' };
    }
  }
}
```

## Usage in API Routes

### API Route Example

```typescript
import { commonSchemas } from '@/app/[locale]/types/core';
import { parseAndValidateRequest } from '@/app/[locale]/lib/utils';

export async function POST(request: NextRequest) {
  try {
    // Validate request body using commonSchemas
    const schema = z.object({
      phone: commonSchemas.phone,
      name: z.string().min(1),
    });

    const { data, error } = await parseAndValidateRequest(request, schema);
    if (error) {
      return createErrorResponse(error, 'VALIDATION_ERROR');
    }

    // Process the validated data
    const result = await CustomerService.addCustomer(data, storeId);
    
    return createSuccessResponse(result);
  } catch (error) {
    return handleApiError(error, 'Customer API');
  }
}
```

## Benefits of Using Common Schemas

1. **Consistency**: All phone validation uses the same logic across the application
2. **Maintainability**: Changes to phone validation only need to be made in one place
3. **Type Safety**: Zod provides excellent TypeScript integration
4. **Reusability**: Schemas can be composed and extended as needed
5. **Error Handling**: Consistent error messages across all forms
6. **Normalization**: Automatic phone number normalization for database storage

## Migration Guide

### Before (Direct validation)
```typescript
// Old way - direct validation
const phoneValidation = validatePhoneNumber(phone);
if (!phoneValidation.isValid) {
  return { error: phoneValidation.error };
}
```

### After (Using commonSchemas)
```typescript
// New way - using commonSchemas
const phoneSchema = commonSchemas.phone;
const result = phoneSchema.safeParse(phone);
if (!result.success) {
  return { error: result.error.errors[0]?.message };
}
```

This approach provides better type safety, consistency, and maintainability across your application. 