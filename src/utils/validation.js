/**
 * Form Validation Utility
 * 
 * Provides consistent validation rules and error messages
 * across all forms in the application.
 */

import langStore from '@/stores/langStore'

/**
 * Validation rule types
 */
export const ValidationRules = {
  REQUIRED: 'required',
  MIN_LENGTH: 'minLength',
  MAX_LENGTH: 'maxLength',
  EMAIL: 'email',
  USERNAME: 'username',
  PASSWORD: 'password',
  URL: 'url',
  NUMERIC: 'numeric',
  POSITIVE_NUMBER: 'positiveNumber',
  ALPHA: 'alpha',
  ALPHANUMERIC: 'alphanumeric',
  CUSTOM: 'custom'
}

/**
 * Validation result structure
 */
class ValidationResult {
  constructor(isValid = true, message = '', field = '') {
    this.isValid = isValid
    this.message = message
    this.field = field
  }
}

/**
 * Individual validation functions
 */
const validators = {
  required: (value, params = {}) => {
    const { fieldName = 'Field' } = params
    const isValid = value !== null && value !== undefined && String(value).trim() !== ''
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} is required`,
      params.field
    )
  },

  minLength: (value, params = {}) => {
    const { min = 0, fieldName = 'Field' } = params
    const strValue = String(value || '')
    const isValid = strValue.length >= min
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must be at least ${min} characters long`,
      params.field
    )
  },

  maxLength: (value, params = {}) => {
    const { max = Infinity, fieldName = 'Field' } = params
    const strValue = String(value || '')
    const isValid = strValue.length <= max
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must be no more than ${max} characters long`,
      params.field
    )
  },

  email: (value, params = {}) => {
    const { fieldName = 'Email' } = params
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const isValid = !value || emailRegex.test(String(value))
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must be a valid email address`,
      params.field
    )
  },

  username: (value, params = {}) => {
    const { fieldName = 'Username' } = params
    const usernameRegex = /^[a-zA-Z0-9_]+$/
    const strValue = String(value || '')
    const isValid = strValue.length >= 3 && usernameRegex.test(strValue)
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must be at least 3 characters and contain only letters, numbers, and underscores`,
      params.field
    )
  },

  password: (value, params = {}) => {
    const { fieldName = 'Password', minLength = 8 } = params
    const strValue = String(value || '')
    const hasMinLength = strValue.length >= minLength
    const hasLetter = /[a-zA-Z]/.test(strValue)
    const hasNumber = /\d/.test(strValue)
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(strValue)
    
    if (!hasMinLength) {
      return new ValidationResult(false, `${fieldName} must be at least ${minLength} characters long`, params.field)
    }
    
    if (!hasLetter) {
      return new ValidationResult(false, `${fieldName} must contain at least one letter`, params.field)
    }
    
    if (!hasNumber) {
      return new ValidationResult(false, `${fieldName} must contain at least one number`, params.field)
    }
    
    if (!hasSpecial) {
      return new ValidationResult(false, `${fieldName} must contain at least one special character`, params.field)
    }
    
    return new ValidationResult(true)
  },

  url: (value, params = {}) => {
    const { fieldName = 'URL' } = params
    if (!value) return new ValidationResult(true) // Optional field
    
    try {
      new URL(String(value))
      return new ValidationResult(true)
    } catch {
      return new ValidationResult(false, `${fieldName} must be a valid URL`, params.field)
    }
  },

  numeric: (value, params = {}) => {
    const { fieldName = 'Field' } = params
    const isValid = !value || !isNaN(Number(value))
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must be a number`,
      params.field
    )
  },

  positiveNumber: (value, params = {}) => {
    const { fieldName = 'Field' } = params
    const numValue = Number(value)
    const isValid = !value || (!isNaN(numValue) && numValue > 0)
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must be a positive number`,
      params.field
    )
  },

  alpha: (value, params = {}) => {
    const { fieldName = 'Field' } = params
    const alphaRegex = /^[a-zA-Z\s]*$/
    const isValid = !value || alphaRegex.test(String(value))
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must contain only letters`,
      params.field
    )
  },

  alphanumeric: (value, params = {}) => {
    const { fieldName = 'Field' } = params
    const alphanumericRegex = /^[a-zA-Z0-9\s]*$/
    const isValid = !value || alphanumericRegex.test(String(value))
    return new ValidationResult(
      isValid,
      isValid ? '' : `${fieldName} must contain only letters and numbers`,
      params.field
    )
  },

  custom: (value, params = {}) => {
    const { validator, fieldName = 'Field' } = params
    if (typeof validator !== 'function') {
      return new ValidationResult(false, 'Invalid custom validator', params.field)
    }
    
    try {
      const result = validator(value)
      if (typeof result === 'boolean') {
        return new ValidationResult(result, result ? '' : `${fieldName} is invalid`, params.field)
      }
      if (typeof result === 'string') {
        return new ValidationResult(false, result, params.field)
      }
      if (result && typeof result === 'object') {
        return new ValidationResult(result.isValid || false, result.message || '', params.field)
      }
      return new ValidationResult(true)
    } catch (error) {
      return new ValidationResult(false, `${fieldName} validation failed: ${error.message}`, params.field)
    }
  }
}

/**
 * Validation schema builder
 */
export class ValidationSchema {
  constructor() {
    this.rules = {}
  }

  field(fieldName, fieldLabel) {
    if (!this.rules[fieldName]) {
      this.rules[fieldName] = {
        label: fieldLabel || fieldName,
        validators: []
      }
    }
    return {
      required: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.REQUIRED,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      minLength: (min, message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.MIN_LENGTH,
          params: { min, fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      maxLength: (max, message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.MAX_LENGTH,
          params: { max, fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      email: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.EMAIL,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      username: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.USERNAME,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      password: (minLength = 8, message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.PASSWORD,
          params: { minLength, fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      url: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.URL,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      numeric: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.NUMERIC,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      positive: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.POSITIVE_NUMBER,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      alpha: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.ALPHA,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      alphanumeric: (message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.ALPHANUMERIC,
          params: { fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      },
      custom: (validator, message) => {
        this.rules[fieldName].validators.push({
          type: ValidationRules.CUSTOM,
          params: { validator, fieldName: fieldLabel || fieldName, field: fieldName },
          message
        })
        return this
      }
    }
  }
}

/**
 * Main validation function
 */
export function validate(data, schema) {
  const results = {
    isValid: true,
    errors: {},
    messages: []
  }

  // If schema is a ValidationSchema instance, use its rules
  const rules = schema instanceof ValidationSchema ? schema.rules : schema

  for (const [fieldName, fieldRules] of Object.entries(rules)) {
    const value = data[fieldName]
    const fieldErrors = []

    for (const rule of fieldRules.validators || []) {
      const validator = validators[rule.type]
      if (validator) {
        const result = validator(value, rule.params)
        if (!result.isValid) {
          fieldErrors.push(rule.message || result.message)
          results.isValid = false
        }
      }
    }

    if (fieldErrors.length > 0) {
      results.errors[fieldName] = fieldErrors
      results.messages.push(...fieldErrors)
    }
  }

  return results
}

/**
 * Quick validation functions for common use cases
 */
export const quickValidate = {
  required: (value, fieldName = 'Field') => validators.required(value, { fieldName }),
  email: (value, fieldName = 'Email') => validators.email(value, { fieldName }),
  username: (value, fieldName = 'Username') => validators.username(value, { fieldName }),
  password: (value, fieldName = 'Password') => validators.password(value, { fieldName }),
  url: (value, fieldName = 'URL') => validators.url(value, { fieldName }),
  minLength: (value, min, fieldName = 'Field') => validators.minLength(value, { min, fieldName }),
  maxLength: (value, max, fieldName = 'Field') => validators.maxLength(value, { max, fieldName })
}

export default {
  validate,
  ValidationSchema,
  ValidationRules,
  ValidationResult,
  quickValidate
}