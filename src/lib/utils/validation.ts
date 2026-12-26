/**
 * Validation Utility Functions
 * Helper functions for data validation and form validation
 */

/**
 * Email validation
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Password validation
 */
export function isValidPassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * URL validation
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Phone number validation
 */
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s-()]{10,}$/;
  return phoneRegex.test(phone);
}

/**
 * Hex color validation
 */
export function isValidHexColor(color: string): boolean {
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexRegex.test(color);
}

/**
 * Date validation
 */
export function isValidDate(date: string): boolean {
  return !isNaN(Date.parse(date));
}

/**
 * Time validation (HH:MM format)
 */
export function isValidTime(time: string): boolean {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

/**
 * Number range validation
 */
export function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * String length validation
 */
export function isValidLength(value: string, min: number, max: number): boolean {
  return value.length >= min && value.length <= max;
}

/**
 * Required field validation
 */
export function isRequired(value: any): boolean {
  if (value === null || value === undefined) {
    return false;
  }
  
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  
  return true;
}

/**
 * Habit validation
 */
export function validateHabit(habit: {
  name: string;
  description: string;
  categoryId: string;
  frequency: string;
  targetDays: number[];
  color: string;
}): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Name validation
  if (!isRequired(habit.name)) {
    errors.name = 'Habit name is required';
  } else if (!isValidLength(habit.name, 1, 100)) {
    errors.name = 'Habit name must be between 1 and 100 characters';
  }
  
  // Description validation
  if (habit.description && !isValidLength(habit.description, 0, 500)) {
    errors.description = 'Description must be less than 500 characters';
  }
  
  // Category validation
  if (!isRequired(habit.categoryId)) {
    errors.categoryId = 'Category is required';
  }
  
  // Frequency validation
  if (!isRequired(habit.frequency)) {
    errors.frequency = 'Frequency is required';
  } else if (!['daily', 'weekly', 'custom'].includes(habit.frequency)) {
    errors.frequency = 'Invalid frequency value';
  }
  
  // Target days validation
  if (habit.frequency === 'weekly' || habit.frequency === 'custom') {
    if (!Array.isArray(habit.targetDays) || habit.targetDays.length === 0) {
      errors.targetDays = 'At least one target day must be selected';
    } else if (!habit.targetDays.every(day => isInRange(day, 0, 6))) {
      errors.targetDays = 'Invalid target day values';
    }
  }
  
  // Color validation
  if (!isRequired(habit.color)) {
    errors.color = 'Color is required';
  } else if (!isValidHexColor(habit.color)) {
    errors.color = 'Invalid hex color format';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Category validation
 */
export function validateCategory(category: {
  name: string;
  description: string;
  color: string;
}): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Name validation
  if (!isRequired(category.name)) {
    errors.name = 'Category name is required';
  } else if (!isValidLength(category.name, 1, 50)) {
    errors.name = 'Category name must be between 1 and 50 characters';
  }
  
  // Description validation
  if (category.description && !isValidLength(category.description, 0, 200)) {
    errors.description = 'Description must be less than 200 characters';
  }
  
  // Color validation
  if (!isRequired(category.color)) {
    errors.color = 'Color is required';
  } else if (!isValidHexColor(category.color)) {
    errors.color = 'Invalid hex color format';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * User validation
 */
export function validateUser(user: {
  name: string;
  email: string;
}): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Name validation
  if (!isRequired(user.name)) {
    errors.name = 'Name is required';
  } else if (!isValidLength(user.name, 1, 100)) {
    errors.name = 'Name must be between 1 and 100 characters';
  }
  
  // Email validation
  if (!isRequired(user.email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(user.email)) {
    errors.email = 'Invalid email format';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate and sanitize an object recursively
 */
export function sanitizeObject<T>(obj: T): T {
  if (typeof obj === 'string') {
    return sanitizeInput(obj) as T;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item)) as T;
  }
  
  if (typeof obj === 'object' && obj !== null) {
    const sanitized: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
    }
    return sanitized;
  }
  
  return obj;
}

/**
 * Luhn algorithm for credit card validation
 */
export function isValidCreditCard(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }
  
  let sum = 0;
  let isEven = false;
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

/**
 * UUID validation
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Username validation
 */
export function isValidUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
}

/**
 * Postal code validation (basic)
 */
export function isValidPostalCode(postalCode: string, countryCode: string = 'US'): boolean {
  const patterns: Record<string, RegExp> = {
    US: /^\d{5}(-\d{4})?$/,
    UK: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i,
    CA: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i,
    DE: /^\d{5}$/,
    FR: /^\d{5}$/,
    JP: /^\d{3}-\d{4}$/
  };
  
  const pattern = patterns[countryCode] || patterns.US;
  return pattern.test(postalCode);
}

/**
 * File type validation
 */
export function isValidFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

/**
 * File size validation
 */
export function isValidFileSize(file: File, maxSizeInMB: number): boolean {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
}

/**
 * Generic validation result type
 */
export type ValidationResult<T> = {
  isValid: boolean;
  errors: Record<keyof T, string>;
  data?: T;
};

/**
 * Create a validation function for any schema
 */
export function createValidator<T>(
  schema: Record<keyof T, (value: any) => boolean | string>
): (data: T) => ValidationResult<T> {
  return (data: T) => {
    const errors: Record<keyof T, string> = {} as Record<keyof T, string>;
    let isValid = true;
    
    for (const field in schema) {
      const validator = schema[field];
      const result = validator(data[field]);
      
      if (result !== true) {
        errors[field] = typeof result === 'string' ? result : 'Invalid value';
        isValid = false;
      }
    }
    
    return {
      isValid,
      errors,
      data: isValid ? data : undefined
    };
  };
}
