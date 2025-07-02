/**
 * Phone number validation utilities
 * Supports Bangladesh phone number formats
 */

export interface PhoneValidationResult {
    isValid: boolean;
    error?: string;
    normalizedPhone?: string;
}

/**
 * Validates Bangladesh phone number format
 * @param phone - The phone number to validate
 * @returns PhoneValidationResult with validation status and error message if invalid
 */
export function validatePhoneNumber(phone: string): PhoneValidationResult {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/[^0-9]/g, '');
    
    // Check if phone number is empty
    if (!phone.trim()) {
        return { isValid: false, error: 'Phone number is required' };
    }
    
    // Check minimum length (should be at least 10 digits for Bangladesh)
    if (digitsOnly.length < 10) {
        return { isValid: false, error: 'Phone number must be at least 10 digits' };
    }
    
    // Check maximum length (should not exceed 15 digits including country code)
    if (digitsOnly.length > 15) {
        return { isValid: false, error: 'Phone number is too long' };
    }
    
    // Validate Bangladesh phone number patterns
    if (digitsOnly.startsWith('880')) {
        // International format with Bangladesh country code
        const localNumber = digitsOnly.substring(3);
        if (localNumber.length !== 10) {
            return { isValid: false, error: 'Invalid Bangladesh phone number format' };
        }
        if (!localNumber.startsWith('1')) {
            return { isValid: false, error: 'Invalid Bangladesh mobile number (should start with 1)' };
        }
        const secondDigit = parseInt(localNumber.charAt(1));
        if (secondDigit < 3 || secondDigit > 9) {
            return { isValid: false, error: 'Invalid Bangladesh mobile number (second digit should be 3-9)' };
        }
        return { isValid: true, normalizedPhone: `0${localNumber}` };
    } else if (digitsOnly.startsWith('0')) {
        // Local format starting with 0
        if (digitsOnly.length !== 11) {
            return { isValid: false, error: 'Local phone number should be 11 digits (including leading 0)' };
        }
        if (!digitsOnly.startsWith('01')) {
            return { isValid: false, error: 'Local phone number should start with 01' };
        }
        const thirdDigit = parseInt(digitsOnly.charAt(2));
        if (thirdDigit < 3 || thirdDigit > 9) {
            return { isValid: false, error: 'Invalid Bangladesh mobile number (third digit should be 3-9)' };
        }
        return { isValid: true, normalizedPhone: digitsOnly };
    } else if (digitsOnly.length === 10) {
        // 10-digit number without country code
        if (!digitsOnly.startsWith('1')) {
            return { isValid: false, error: 'Invalid Bangladesh mobile number (should start with 1)' };
        }
        const secondDigit = parseInt(digitsOnly.charAt(1));
        if (secondDigit < 3 || secondDigit > 9) {
            return { isValid: false, error: 'Invalid Bangladesh mobile number (second digit should be 3-9)' };
        }
        return { isValid: true, normalizedPhone: `0${digitsOnly}` };
    } else {
        return { isValid: false, error: 'Invalid phone number format. Please use Bangladesh phone number format' };
    }
}

/**
 * Normalizes phone number to standard format (01XXXXXXXXX)
 * @param phone - The phone number to normalize
 * @returns Normalized phone number or null if invalid
 */
export function normalizePhoneNumber(phone: string): string | null {
    const validation = validatePhoneNumber(phone);
    return validation.isValid ? validation.normalizedPhone || null : null;
}

/**
 * Checks if a phone number is in valid Bangladesh format
 * @param phone - The phone number to check
 * @returns boolean indicating if the phone number is valid
 */
export function isValidBangladeshPhone(phone: string): boolean {
    return validatePhoneNumber(phone).isValid;
}

/**
 * Extracts the local number from various phone formats
 * @param phone - The phone number to extract from
 * @returns The local number (without country code) or null if invalid
 */
export function extractLocalNumber(phone: string): string | null {
    const digitsOnly = phone.replace(/[^0-9]/g, '');
    
    if (digitsOnly.startsWith('880')) {
        return digitsOnly.substring(3);
    } else if (digitsOnly.startsWith('0')) {
        return digitsOnly;
    } else if (digitsOnly.length === 10) {
        return `0${digitsOnly}`;
    }
    
    return null;
} 