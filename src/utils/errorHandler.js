/**
 * Centralized Error Handling Utility
 * 
 * Provides consistent error handling, logging, and user feedback
 * across the entire application.
 */

import { showToast } from '@/stores/toastStore'
import config from '@/config'

/**
 * Error types for categorization
 */
export const ErrorTypes = {
  NETWORK: 'network',
  VALIDATION: 'validation', 
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  NOT_FOUND: 'not_found',
  SERVER: 'server',
  CLIENT: 'client',
  UNKNOWN: 'unknown'
}

/**
 * Error severity levels
 */
export const ErrorSeverity = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
}

/**
 * Enhanced error class with additional context
 */
export class AppError extends Error {
  constructor(message, type = ErrorTypes.UNKNOWN, severity = ErrorSeverity.MEDIUM, originalError = null) {
    super(message)
    this.name = 'AppError'
    this.type = type
    this.severity = severity
    this.originalError = originalError
    this.timestamp = new Date().toISOString()
    this.userAgent = navigator.userAgent
  }
}

/**
 * Determines error type from various error sources
 */
function categorizeError(error) {
  if (!error) return ErrorTypes.UNKNOWN
  
  // Network errors
  if (error.code === 'NETWORK_ERROR' || !navigator.onLine) {
    return ErrorTypes.NETWORK
  }
  
  // HTTP status codes
  if (error.response?.status) {
    const status = error.response.status
    if (status === 401) return ErrorTypes.AUTHENTICATION
    if (status === 403) return ErrorTypes.AUTHORIZATION
    if (status === 404) return ErrorTypes.NOT_FOUND
    if (status >= 400 && status < 500) return ErrorTypes.CLIENT
    if (status >= 500) return ErrorTypes.SERVER
  }
  
  // Validation errors
  if (error.name === 'ValidationError' || error.type === 'validation') {
    return ErrorTypes.VALIDATION
  }
  
  return ErrorTypes.UNKNOWN
}

/**
 * Determines appropriate user message based on error type
 */
function getUserMessage(error, context = '') {
  const type = categorizeError(error)
  
  switch (type) {
    case ErrorTypes.NETWORK:
      return config.errors.networkErrorMessage
    case ErrorTypes.VALIDATION:
      return config.errors.validationErrorMessage
    case ErrorTypes.AUTHENTICATION:
      return 'Please log in to continue.'
    case ErrorTypes.AUTHORIZATION:
      return 'You do not have permission to perform this action.'
    case ErrorTypes.NOT_FOUND:
      return 'The requested resource was not found.'
    case ErrorTypes.SERVER:
      return 'Server error. Please try again later.'
    default:
      return context ? `Failed to ${context}. Please try again.` : config.errors.defaultMessage
  }
}

/**
 * Logs errors appropriately based on environment and severity
 */
function logError(error, context = '', additionalData = {}) {
  const errorInfo = {
    message: error.message,
    type: error.type || categorizeError(error),
    severity: error.severity || ErrorSeverity.MEDIUM,
    context,
    timestamp: new Date().toISOString(),
    url: window.location.href,
    userAgent: navigator.userAgent,
    additionalData,
    stack: error.stack
  }
  
  // Always log to console in development
  if (config.features.enableConsoleLogging) {
    console.group(`🚨 Error in ${context || 'Application'}`)
    console.error('Message:', error.message)
    console.error('Type:', errorInfo.type)
    console.error('Severity:', errorInfo.severity)
    console.error('Original Error:', error)
    if (additionalData && Object.keys(additionalData).length > 0) {
      console.error('Additional Data:', additionalData)
    }
    console.groupEnd()
  }
  
  // In production, send to error reporting service
  if (config.features.enableErrorReporting) {
    // Here you would integrate with services like Sentry, LogRocket, etc.
    // sendToErrorReporting(errorInfo)
  }
  
  return errorInfo
}

/**
 * Main error handler function
 */
export function handleError(error, options = {}) {
  const {
    context = '',
    showToUser = true,
    severity = ErrorSeverity.MEDIUM,
    additionalData = {},
    customMessage = null
  } = options
  
  // Create enhanced error if needed
  const enhancedError = error instanceof AppError 
    ? error 
    : new AppError(error.message || 'Unknown error', categorizeError(error), severity, error)
  
  // Log the error
  const errorInfo = logError(enhancedError, context, additionalData)
  
  // Show user-facing message
  if (showToUser) {
    const userMessage = customMessage || getUserMessage(enhancedError, context)
    showToast(userMessage, 'error')
  }
  
  // Handle special cases
  if (enhancedError.type === ErrorTypes.AUTHENTICATION) {
    // Redirect to login after a brief delay
    setTimeout(() => {
      localStorage.removeItem(config.storage.sessionStorageKey)
      window.location.href = config.auth.loginUrl
    }, 2000)
  }
  
  return errorInfo
}

/**
 * Async wrapper that automatically handles errors
 */
export function withErrorHandling(asyncFn, options = {}) {
  return async (...args) => {
    try {
      return await asyncFn(...args)
    } catch (error) {
      handleError(error, options)
      // Re-throw if caller needs to handle it
      if (options.rethrow) {
        throw error
      }
    }
  }
}

/**
 * Form validation error handler
 */
export function handleValidationError(validationResults, formName = 'form') {
  const errors = Array.isArray(validationResults) ? validationResults : [validationResults]
  const errorMessages = errors.map(err => err.message || err).join(', ')
  
  const validationError = new AppError(
    errorMessages,
    ErrorTypes.VALIDATION,
    ErrorSeverity.LOW
  )
  
  handleError(validationError, {
    context: `${formName} validation`,
    customMessage: `Please correct the following: ${errorMessages}`
  })
  
  return false
}

/**
 * Network-specific error handler
 */
export function handleNetworkError(error, operation = 'network operation') {
  const networkError = new AppError(
    'Network request failed',
    ErrorTypes.NETWORK,
    ErrorSeverity.MEDIUM,
    error
  )
  
  handleError(networkError, {
    context: operation,
    additionalData: {
      url: error.config?.url,
      method: error.config?.method
    }
  })
}

export default {
  handleError,
  withErrorHandling,
  handleValidationError,
  handleNetworkError,
  AppError,
  ErrorTypes,
  ErrorSeverity
}